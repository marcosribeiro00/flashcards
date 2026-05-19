# ============================================================
# Build stage
# ============================================================
FROM maven:3.9.6-eclipse-temurin-17-alpine AS build

WORKDIR /app

# Copiar apenas o pom.xml primeiro para cachear o download
# de dependências separadamente do código-fonte.
COPY pom.xml .

# Baixar todas as dependências Maven offline.
# --no-transfer-progress reduz ruído no log de CI.
# -B (batch mode) garante comportamento não-interativo.
RUN mvn dependency:go-offline -B --no-transfer-progress

# Copiar código-fonte após resolver dependências
COPY src ./src

# Compilar e empacotar sem rodar testes na fase de build da imagem.
# Testes devem ser executados separadamente no pipeline de CI.
# -Djacoco.skip=true evita agente de instrumentação desnecessário.
RUN mvn package -DskipTests -B --no-transfer-progress \
    -Djacoco.skip=true \
    -Dmaven.test.skip=true

# ============================================================
# Run stage — JRE mínimo, sem Maven nem JDK em produção
# ============================================================
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copiar apenas o JAR gerado, sem fontes, classes avulsas ou
# arquivos de configuração de desenvolvimento.
COPY --from=build /app/target/*.jar app.jar

# Criar usuário e grupo sem shell nem home directory para
# impedir escalação de privilégios dentro do contêiner.
RUN addgroup -S spring && \
    adduser -S -G spring -s /sbin/nologin -H spring && \
    chown spring:spring app.jar

USER spring:spring

# Flags da JVM focadas em segurança e desempenho em contêineres:
#   -XX:+UseContainerSupport          respeita cgroups do Docker
#   -Djava.security.egd=...urandom    evita bloqueio de entropia
#   -Dfile.encoding=UTF-8             encoding explícito e seguro
EXPOSE 8080

ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-Dfile.encoding=UTF-8", \
  "-jar", "app.jar"]
