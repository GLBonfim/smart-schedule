# Sistema de Agendamento em Java 21

![Java](https://img.shields.io/badge/Java-21-blue) ![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2-green) ![Maven](https://img.shields.io/badge/Maven-3.9-orange) ![License](https://img.shields.io/badge/License-MIT-lightgrey)

Um **sistema de agendamento** desenvolvido em **Java 21** utilizando **Spring Boot** e **Spring Data JPA**, com persistência em banco de dados relacional. O sistema permite gerenciar compromissos de forma simples e escalável.

---

## Funcionalidades

- Cadastrar novos agendamentos com data, horário e descrição.
- Listar todos os agendamentos.
- Atualizar agendamentos existentes.
- Remover agendamentos.
- Persistência de dados com Spring Data JPA.
- Estrutura modular que permite futuras integrações (API REST, interface web, notificações).

---

## Tecnologias Utilizadas

- Java 21
- Spring Boot 3.2
- Spring Data JPA
- Maven 3.9
- Banco de dados H2 (para teste) / MySQL (opcional)
- Git & GitHub

---

## Pré-requisitos

- Java 21 instalado
- Maven instalado
- Banco de dados configurado (H2 ou MySQL)

---

## Configuração do Projeto

Antes de rodar, crie um arquivo `application.properties` baseado no `application-example.properties`:

```bash

cp application-example.properties application.properties
```

## Como Rodar o Projeto

1. Clone este repositório:
   ```bash
   git clone https://github.com/GLBonfim/smart-schedule.git
   cd smart-schedule
   ```

2. Configure o `application.properties` ou `application.yml` para seu banco de dados.

3. Compile e execute o projeto com Maven:
   ```bash
   mvn spring-boot:run
   ```

4. Acesse a API no navegador ou via Postman:
   ```
   GET http://localhost:8080/agendamentos
   ```
   ---

 5. (Opcional) Preparar para outros bancos**

Se no futuro você migrar para MySQL, PostgreSQL, etc., basta alterar `application.properties` localmente:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smartdb
spring.datasource.username=meu_usuario
spring.datasource.password=minha_senha
spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect
```

---

## Estrutura do Projeto

```
src/
├─ main/
│  ├─ java/com/smart/scheduler/
│  │  ├─ controller/      # Endpoints REST
│  │  ├─ model/           # Entidades JPA
│  │  ├─ repository/      # Repositórios Spring Data JPA
│  │  ├─ service/         # Lógica de negócio
│  │  └─ SmartScheduleApplication.java
└─ test/
   └─ java/com/smart/scheduler/
       └─ SmartScheduleApplicationTests.java
```

---

## Próximos Passos

⏳ Criar uma interface web com Thymeleaf ou React. <br>
⏳ Implementar autenticação e autorização.<br>
⏳ Notificações de lembrete via e-mail ou SMS.<br>
⏳ Transformar em uma API completa REST para integração com outros sistemas.

---

## Autor

**Guilherme Bonfim** – [GLBonfim](https://github.com/GLBonfim/)

---

## Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para mais detalhes.

