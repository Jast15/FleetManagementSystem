# Dockerfile для Auth Service

# ИЗМЕНЕНИЕ: Используем образ с уже установленным Maven и Java 21
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Копируем pom.xml и скачиваем зависимости
COPY pom.xml .
RUN mvn dependency:go-offline

# Копируем исходный код
COPY src/ /app/src/

# Собираем приложение (пропускаем тесты для ускорения)
RUN mvn package -DskipTests

# --- Второй этап (Запуск) ---
# Для запуска нам нужен только легкий JRE (без Maven)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Копируем готовый JAR файл из первого этапа
COPY --from=build /app/target/*.jar app.jar



# Указываем команду запуска
ENTRYPOINT ["java", "-jar", "app.jar"]

# Открываем порт
EXPOSE 8081