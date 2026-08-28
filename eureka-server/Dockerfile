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
COPY eureka-server/src eureka-server/src
RUN mvn -pl eureka-server -am clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/eureka-server/target/*.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "app.jar"]
