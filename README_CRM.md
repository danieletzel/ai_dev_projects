# CRM Médico Simples

Sistema de gestão médica completo para gerenciar pacientes, médicos e consultas.

## Características

### Backend (FastAPI)
- API RESTful completa com endpoints CRUD
- Validação de dados com Pydantic
- Armazenamento em arquivos JSON
- CORS configurado para integração frontend

### Funcionalidades

#### Pacientes
- Cadastro completo com dados pessoais
- Histórico médico e alergias
- Validação de CPF único
- Impedimento de exclusão com consultas agendadas

#### Médicos
- Cadastro com CRM e especialidade
- Validação de CRM único
- Impedimento de exclusão com consultas agendadas

#### Consultas
- Agendamento vinculando paciente e médico
- Data, horário e motivo da consulta
- Status (agendada, realizada, cancelada)
- Observações opcionais

#### Dashboard
- Estatísticas em tempo real
- Total de pacientes, médicos e consultas
- Contador de consultas por status

## Tecnologias

- **Backend**: FastAPI, Python 3.9+
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Armazenamento**: JSON files
- **Design**: Responsivo com gradientes modernos

## Como Executar

### Opção 1: Diretamente com Python

```bash
# Instalar dependências
pip install fastapi uvicorn pydantic

# Executar o backend
python medical_crm.py
```

O servidor estará disponível em `http://localhost:8001`

### Opção 2: Com Docker

```bash
# Build da imagem
docker build -f Dockerfile.crm -t medical-crm .

# Executar o container
docker run -p 8001:8001 -v $(pwd)/crm_data:/app/crm_data medical-crm
```

## Acessar a Aplicação

1. Backend (API): `http://localhost:8001/crm/`
2. Frontend: Abrir `crm_frontend/index.html` no navegador

**Importante**: O frontend precisa que o backend esteja rodando para funcionar.

## Endpoints da API

### Pacientes
- `GET /crm/patients/` - Listar todos os pacientes
- `GET /crm/patients/{id}` - Obter paciente específico
- `POST /crm/patients/` - Criar novo paciente
- `PUT /crm/patients/{id}` - Atualizar paciente
- `DELETE /crm/patients/{id}` - Deletar paciente

### Médicos
- `GET /crm/doctors/` - Listar todos os médicos
- `GET /crm/doctors/{id}` - Obter médico específico
- `POST /crm/doctors/` - Criar novo médico
- `PUT /crm/doctors/{id}` - Atualizar médico
- `DELETE /crm/doctors/{id}` - Deletar médico

### Consultas
- `GET /crm/appointments/` - Listar todas as consultas
- `GET /crm/appointments/{id}` - Obter consulta específica
- `POST /crm/appointments/` - Criar nova consulta
- `PUT /crm/appointments/{id}` - Atualizar consulta
- `DELETE /crm/appointments/{id}` - Deletar consulta

### Dashboard
- `GET /crm/dashboard/` - Obter estatísticas

## Estrutura de Dados

### Paciente
```json
{
  "name": "João Silva",
  "cpf": "123.456.789-00",
  "birth_date": "1990-01-15",
  "phone": "(11) 98765-4321",
  "email": "joao@email.com",
  "address": "Rua Example, 123",
  "medical_history": "Hipertensão",
  "allergies": "Penicilina"
}
```

### Médico
```json
{
  "name": "Dra. Maria Santos",
  "crm": "12345-SP",
  "specialty": "Cardiologia",
  "phone": "(11) 91234-5678",
  "email": "maria@clinica.com"
}
```

### Consulta
```json
{
  "patient_id": 1,
  "doctor_id": 1,
  "appointment_date": "2025-11-10",
  "appointment_time": "14:30",
  "reason": "Consulta de rotina",
  "notes": "Paciente relata dores no peito",
  "status": "agendada"
}
```

## Próximas Melhorias

- [ ] Integração com banco de dados (PostgreSQL/MySQL)
- [ ] Autenticação e autorização
- [ ] Prontuário eletrônico completo
- [ ] Receitas médicas
- [ ] Relatórios e gráficos
- [ ] Sistema de notificações (email/SMS)
- [ ] Integração com agenda do Google
- [ ] Histórico de consultas do paciente
- [ ] Exportação de dados (PDF/Excel)

## Autor

Desenvolvido com FastAPI e muito café.
