from rest_framework.test import APITestCase


class RelatorioPermissionTests(APITestCase):
    def test_anonimo_so_le(self):
        self.assertEqual(self.client.get("/api/relatorios/").status_code, 200)
        self.assertEqual(self.client.post("/api/relatorios/", {}).status_code, 401)
        for method in (self.client.put, self.client.patch, self.client.delete):
            self.assertEqual(method("/api/relatorios/1/").status_code, 401)
