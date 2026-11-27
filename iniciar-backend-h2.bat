@echo off
title Sistema de Pedidos - Backend (H2 en memoria)
echo ==========================================
echo    INICIANDO BACKEND (Spring Boot 3 - H2)
echo ==========================================
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"
pause
