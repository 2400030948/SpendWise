# Multi-stage build: compile with Maven, run with a slim JRE
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY eureka-server/pom.xml eureka-server/pom.xml
COPY api-gateway/pom.xml api-gateway/pom.xml
COPY auth-service/pom.xml auth-service/pom.xml
COPY category-service/pom.xml category-service/pom.xml
COPY expense-service/pom.xml expense-service/pom.xml
COPY report-service/pom.xml report-service/pom.xml
COPY category-service/src category-service/src
RUN mvn -pl category-service -am clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/category-service/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
