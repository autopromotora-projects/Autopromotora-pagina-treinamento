# Plataforma de Treinamento

Plataforma web que reúne vídeos de treinamento e roteiros (PDF/DOC/DOCX), organizados por banco. Administradores publicam o conteúdo; parceiros e vendedores o consultam.

| Parte | Pasta | Tecnologias |
| --- | --- | --- |
| API | [`Backend_Treinamento/`](Backend_Treinamento) | Python 3.12, Django 5.2, Django REST Framework, PostgreSQL |
| Interface | [`Frontend_treinamento/`](Frontend_treinamento) | Next.js 16, React 19, Tailwind CSS 4 |

## Como rodar

Pré-requisitos: Docker com Compose, Node.js 20.9+ e um PostgreSQL acessível (o Compose **não** sobe o banco).

### 1. Backend

Crie `Backend_Treinamento/.env` **antes** do build, pois a imagem precisa dele para coletar os arquivos estáticos:

```env
DJANGO_SECRET_KEY=troque-por-uma-chave-secreta
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DJANGO_CORS_ALLOWED_ORIGINS=http://localhost:3000
DJANGO_CSRF_TRUSTED_ORIGINS=http://localhost:3000

DB_NAME=treinamento
DB_USER=postgres
DB_PASSWORD=sua-senha
# IP ou host do PostgreSQL; dentro do container, "localhost" é o próprio container
DB_HOST=seu-host
DB_PORT=5432
```

Todas são necessárias, exceto `DJANGO_DEBUG` (padrão `False`) e `DJANGO_ALLOWED_HOSTS` (padrão `*`). Não versione esse arquivo.

```bash
cd Backend_Treinamento
docker compose up -d --build
docker compose exec web python manage.py migrate
```

A API fica em <http://localhost:8000/api/> e o Django Admin em <http://localhost:8000/admin/>.

<details>
<summary>Sem Docker</summary>

Requer Python 3.12, `gcc` e `libpq-dev`, além do mesmo `.env`.

```bash
cd Backend_Treinamento
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Nos comandos abaixo, omita `docker compose exec web`.

</details>

### 2. Primeiro administrador

O login usa o CPF como nome de usuário e exige um perfil `Partners`, que o `createsuperuser` não cria. Informe o CPF como usuário e depois crie o perfil:

```bash
docker compose exec web python manage.py createsuperuser
docker compose exec web python manage.py shell
```

```python
from django.contrib.auth.models import User
from usuarios.models import Partners

u = User.objects.get(username="SEU_CPF")
Partners.objects.create(user=u, name="Seu nome", cpf=u.username, email=u.email, role="admin")
```

### 3. Frontend

Em outro terminal, a partir da raiz:

```bash
cd Frontend_treinamento
echo 'NEXT_PUBLIC_API_URL=http://localhost:8000/api' > .env.local
npm install
npm run dev
```

Acesse <http://localhost:3000>. A URL da API não deve terminar com barra.

Para produção, use `npm run build` e `npm start`. O `NEXT_PUBLIC_API_URL` é fixado no momento do build.

## Perfis de acesso

| Perfil | Vídeos visíveis |
| --- | --- |
| `admin` | Todos |
| `partner` | De parceiros e vendedores |
| `seller` ou sem login | De vendedores |

O painel administrativo aparece para quem tem `role="admin"`, mas a API só permite alterar vídeos e roteiros ou cadastrar usuários a quem tem `is_staff` ou `is_superuser`. Um administrador precisa dos **dois**.

## API

Autenticação pelo cabeçalho `Authorization: Token <token>`.

| Método | Rota | Descrição | Acesso |
| --- | --- | --- | --- |
| POST | `/api/usuarios/register/` | Cadastra usuário | Staff |
| POST | `/api/usuarios/login/` | Retorna o token | Público |
| GET | `/api/usuarios/current-user/` | Dados do usuário | Autenticado |
| GET | `/api/videos/`, `/api/videos/{id}/` | Consulta vídeos | Público, conforme o perfil |
| POST | `/api/videos/` | Envia vídeo | Staff |
| PUT, PATCH, DELETE | `/api/videos/{id}/` | Altera ou exclui vídeo | Staff |
| GET | `/api/relatorios/`, `/api/relatorios/{id}/` | Consulta roteiros | Público |
| POST | `/api/relatorios/` | Envia roteiro | Staff |
| PUT, PATCH, DELETE | `/api/relatorios/{id}/` | Altera ou exclui roteiro | Staff |

As listagens aceitam o filtro `?bank=<banco>`. O que a interface chama de "roteiro" é `relatorio` na API.

## Adicionar um banco

Inclua o identificador e o nome em `BANK_LABELS`, em [`utils/utils.js`](Frontend_treinamento/utils/utils.js), e a imagem `<identificador>.png` em `Frontend_treinamento/public/`, usada quando o vídeo não tem miniatura.

O banco aparece no menu assim que tiver um vídeo ou roteiro.

## Antes de ir para produção

Com `DJANGO_DEBUG=False`, o Django não entrega os uploads; configure um proxy (ex.: Nginx) para isso.
