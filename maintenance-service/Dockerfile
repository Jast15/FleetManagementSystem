# Используем Maven с Java 21 для сборки
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src/ /app/src/
RUN mvn package -DskipTests

# Запуск на легкой Java
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
# Внимание: Порт 8084
EXPOSE 8084
ENTRYPOINT ["java", "-jar", "app.jar"]