# Decisões de Segurança

Documento que registra cada decisão de segurança tomada no projeto
e o risco que ela mitiga.

---

## 1. Axios removido — substituído por Fetch API nativa

**Risco mitigado:** Supply-chain attack  
**Referência:** [axios@1.14.1 / 0.30.4 — RAT via plain-crypto-js, março/2026](https://github.com/axios/axios/issues/10636)

O axios foi comprometido quando a conta npm do mantenedor principal foi
sequestrada. As versões maliciosas injetaram `plain-crypto-js@4.2.1` como
dependência, cujo `postinstall` baixava e executava um RAT multiplataforma
(Windows, macOS, Linux) atribuído ao grupo norte-coreano Sapphire Sleet /
UNC1069.

**Decisão:** substituir axios pela `fetch` nativa, eliminando essa superfície
de ataque por completo. O `fetch` está disponível nativamente em todos os
browsers modernos e no Node.js 18+, sem necessidade de dependência externa.

---

## 2. `--ignore-scripts` no npm install

**Risco mitigado:** Execução de código arbitrário durante instalação de pacotes  
**Arquivo:** `frontend/.npmrc`, `frontend/Dockerfile`

Scripts `postinstall`, `preinstall` e similares executam automaticamente
durante `npm install` — sem interação do usuário. Esse é o vetor exato
do ataque ao axios. A flag `--ignore-scripts` desabilita todos esses
scripts globalmente.

> Desvantagem conhecida: alguns pacotes legítimos precisam de postinstall
> para compilar binários nativos (ex: `esbuild`, `sharp`). Nesses casos,
> permita apenas o script do pacote específico via `npm rebuild <pacote>`.

---

## 3. Versões exatas (sem `^` ou `~`) em `package.json`

**Risco mitigado:** Atualização silenciosa para versão comprometida  
**Arquivo:** `frontend/package.json`, `frontend/.npmrc` (`save-exact=true`)

O operador `^` (padrão do npm) permite que `^1.14.0` resolva para
`1.14.1` — exatamente o que ocorreu no ataque ao axios. Fixar versões
exatas (`"axios": "1.14.0"`) e commitar o `package-lock.json` garante
que o build seja reproduzível e auditável.

---

## 4. `min-release-age=3` no `.npmrc`

**Risco mitigado:** Instalação de pacotes maliciosos recém-publicados  
**Arquivo:** `frontend/.npmrc`

Atrasa a instalação de pacotes publicados há menos de 3 dias. O ataque
ao axios durou ~3 horas; esse controle, somado ao `--ignore-scripts`,
teria isolado o build completamente.

---

## 5. Segredos via variáveis de ambiente — nunca hard-coded

**Risco mitigado:** Exposição de credenciais em repositórios e imagens Docker  
**Arquivos:** `docker-compose.yml`, `.env.example`

Senhas de banco, JWT secret e outras credenciais são lidas de variáveis
de ambiente definidas em `.env` (local, não versionado). O `docker-compose.yml`
usa a sintaxe `:?` que falha explicitamente se a variável não estiver
definida, evitando subir o ambiente com valores vazios.

Para gerar um JWT_SECRET seguro:
```bash
openssl rand -hex 64
```

---

## 6. Bind em loopback (`127.0.0.1`) no Docker Compose

**Risco mitigado:** Exposição acidental de serviços internos na rede  
**Arquivo:** `docker-compose.yml`

Por padrão, `ports: "5432:5432"` expõe a porta em `0.0.0.0`, tornando
o banco de dados acessível em toda interface de rede — incluindo redes
externas em ambientes cloud. Usar `127.0.0.1:5432:5432` restringe o
acesso apenas ao localhost.

---

## 7. `no-new-privileges` em todos os contêineres

**Risco mitigado:** Escalação de privilégios via `setuid`/`setgid`  
**Arquivo:** `docker-compose.yml`

A opção `security_opt: no-new-privileges:true` impede que processos
dentro do contêiner adquiram novos privilégios via chamadas de sistema
`execve` com bits `setuid`/`setgid`.

---

## 8. Usuário não-root no contêiner do backend

**Risco mitigado:** Comprometimento do host em caso de escape do contêiner  
**Arquivo:** `backend/Dockerfile`

O usuário `spring` é criado sem shell (`/sbin/nologin`) e sem home
directory (`-H`). Se um atacante conseguir execução remota dentro do
contêiner, não terá acesso de root nem shell interativo.

---

## 9. Imagem de runtime mínima (JRE, não JDK)

**Risco mitigado:** Superfície de ataque expandida por ferramentas desnecessárias  
**Arquivo:** `backend/Dockerfile`

A imagem de produção usa `eclipse-temurin:17-jre-alpine` (sem compilador,
sem `javac`, sem `jshell`). A imagem Alpine tem ~8 MB de sistema base
contra ~80 MB do Debian/Ubuntu, reduzindo o número de pacotes e CVEs potenciais.

---

## 10. `.dockerignore` em ambos os serviços

**Risco mitigado:** Inclusão acidental de segredos ou artefatos de dev na imagem  
**Arquivos:** `frontend/.dockerignore`, `backend/.dockerignore`

Sem `.dockerignore`, o `COPY . .` inclui `.env`, `node_modules`,
`target/`, arquivos de IDE e outros artefatos desnecessários — aumentando
o tamanho da imagem e potencialmente vazando segredos em camadas do Docker.
