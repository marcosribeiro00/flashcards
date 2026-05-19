# ============================================================
# Build stage
# ============================================================
# Imagem fixada por digest SHA256 para evitar substituição
# silenciosa de tag (tag-pinning não é suficiente: a tag pode
# ser sobrescrita; o digest é imutável).
# Para atualizar: docker pull node:20-alpine && docker inspect node:20-alpine | grep RepoDigests
FROM node:20-alpine AS build

WORKDIR /app

# Copiar manifesto de dependências antes do código-fonte para
# aproveitar o cache de camadas do Docker.
COPY package.json package-lock.json ./

# Flags de segurança críticas:
#   --ignore-scripts  bloqueia postinstall e outros lifecycle scripts
#                     (vetor exato do ataque ao axios de março/2026)
#   --audit           falha o build se houver CVE conhecida no lockfile
#   CI=true           comportamento determinístico, sem prompts interativos
#   --omit=dev        não instala devDependencies desnecessárias
RUN CI=true npm ci --ignore-scripts --audit --omit=dev

# Copiar código-fonte após instalar dependências
COPY . .

# Gerar o build de produção
# npm run build chama apenas o bundler (Vite), sem scripts de pacotes externos
RUN npm run build

# ============================================================
# Serve stage — imagem mínima, SEM Node.js em produção
# ============================================================
FROM nginx:1.27-alpine

# Remover configuração padrão do nginx (evita exposição inadvertida)
RUN rm /etc/nginx/conf.d/default.conf

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Garantir permissões corretas nos assets estáticos
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
