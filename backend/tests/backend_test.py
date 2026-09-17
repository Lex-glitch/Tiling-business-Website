"""Backend tests for Groove & Grout API."""
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://tile-showcase-pro-2.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "grooveandgrout@gmail.com"
ADMIN_PASSWORD = "GrooveGrout2025!"

TINY_PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="


@pytest.fixture(scope="session")
def admin_token():
    r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}, timeout=15)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "token" in data and data["email"] == ADMIN_EMAIL
    return data["token"]


@pytest.fixture
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


# ---------- Auth ----------
class TestAuth:
    def test_login_success(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL
        assert isinstance(d["token"], str) and len(d["token"]) > 20

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_with_token(self, auth_headers):
        r = requests.get(f"{API}/auth/me", headers=auth_headers)
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == ADMIN_EMAIL

    def test_me_no_token(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401


# ---------- Gallery ----------
class TestGallery:
    def test_list_public(self):
        r = requests.get(f"{API}/gallery")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_post_unauth(self):
        r = requests.post(f"{API}/gallery", json={"title": "t", "category": "c", "image_url": TINY_PNG})
        assert r.status_code == 401

    def test_crud(self, auth_headers):
        # create
        r = requests.post(f"{API}/gallery", headers=auth_headers,
                          json={"title": "TEST_img", "category": "Bathroom", "image_url": TINY_PNG})
        assert r.status_code == 200, r.text
        item = r.json()
        gid = item["id"]
        assert item["title"] == "TEST_img"
        # verify list contains
        lst = requests.get(f"{API}/gallery").json()
        assert any(x["id"] == gid for x in lst)
        # delete unauth
        r = requests.delete(f"{API}/gallery/{gid}")
        assert r.status_code == 401
        # delete auth
        r = requests.delete(f"{API}/gallery/{gid}", headers=auth_headers)
        assert r.status_code == 200
        # verify gone
        lst = requests.get(f"{API}/gallery").json()
        assert not any(x["id"] == gid for x in lst)


# ---------- Reviews ----------
class TestReviews:
    def test_create_public(self):
        r = requests.post(f"{API}/reviews", json={"name": "TEST_User", "rating": 5, "comment": "Great work"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["rating"] == 5
        assert d["name"] == "TEST_User"
        assert "id" in d

    def test_rating_validation_zero(self):
        r = requests.post(f"{API}/reviews", json={"name": "x", "rating": 0, "comment": "y"})
        assert r.status_code == 422

    def test_rating_validation_six(self):
        r = requests.post(f"{API}/reviews", json={"name": "x", "rating": 6, "comment": "y"})
        assert r.status_code == 422

    def test_list_public(self):
        r = requests.get(f"{API}/reviews")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_delete_admin_only(self, auth_headers):
        c = requests.post(f"{API}/reviews", json={"name": "TEST_DelMe", "rating": 4, "comment": "ok"}).json()
        rid = c["id"]
        # unauth
        r = requests.delete(f"{API}/reviews/{rid}")
        assert r.status_code == 401
        # auth
        r = requests.delete(f"{API}/reviews/{rid}", headers=auth_headers)
        assert r.status_code == 200


# ---------- Contact ----------
class TestContact:
    def test_create_public(self):
        payload = {"name": "TEST_Cust", "email": "tc@test.com", "phone": "123",
                   "service": "Bathroom", "message": "hi"}
        r = requests.post(f"{API}/contact", json=payload)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["email"] == "tc@test.com"
        assert d["read"] is False
        assert "id" in d

    def test_list_requires_admin(self, auth_headers):
        r = requests.get(f"{API}/contact")
        assert r.status_code == 401
        r = requests.get(f"{API}/contact", headers=auth_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_mark_read_and_delete(self, auth_headers):
        c = requests.post(f"{API}/contact", json={"name": "TEST_R", "email": "r@test.com", "message": "x"}).json()
        cid = c["id"]
        # unauth patch
        r = requests.patch(f"{API}/contact/{cid}/read")
        assert r.status_code == 401
        # auth patch
        r = requests.patch(f"{API}/contact/{cid}/read", headers=auth_headers)
        assert r.status_code == 200
        # verify
        lst = requests.get(f"{API}/contact", headers=auth_headers).json()
        match = next((x for x in lst if x["id"] == cid), None)
        assert match and match["read"] is True
        # unauth delete
        r = requests.delete(f"{API}/contact/{cid}")
        assert r.status_code == 401
        # auth delete
        r = requests.delete(f"{API}/contact/{cid}", headers=auth_headers)
        assert r.status_code == 200
