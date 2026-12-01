# ---------- Etapa 1: compilar el backend con Maven ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B -DskipTests package

# ---------- Etapa 2: imagen liviana para ejecutar ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/sistema-pedidos-0.0.1-SNAPSHOT.jar app.jar

# Perfil "demo": H2 en memoria, sin consola H2 expuesta
ENV SPRING_PROFILES_ACTIVE=demo

# Render define la variable PORT; la app la lee en server.port
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
