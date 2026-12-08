FROM node:20-alpine

# Definir o diretório de trabalho dentro do container. Este será o diretório base para sua aplicação.
WORKDIR /app

# Copiar os arquivos de definição de dependências para o diretório de trabalho.
COPY package*.json ./

RUN npm install

COPY . .
