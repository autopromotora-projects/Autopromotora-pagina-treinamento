from django.contrib.auth.models import User
from rest_framework.test import APITestCase


class RegisterPermissionTests(APITestCase):
    url = "/api/usuarios/register/"
    data = {"cpf": "1", "password": "x", "email": "a@a.com", "name": "A", "role": "admin"}

    def test_apenas_staff_cadastra(self):
        self.assertEqual(self.client.post(self.url, self.data).status_code, 401)

        self.client.force_authenticate(User.objects.create_user("comum"))
        self.assertEqual(self.client.post(self.url, self.data).status_code, 403)

        self.client.force_authenticate(User.objects.create_user("staff", is_staff=True))
        self.assertEqual(self.client.post(self.url, self.data).status_code, 201)
