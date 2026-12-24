# StormFleet

Projeto de portfólio da iniciativa [SandStorm Dev Solutions](https://vitor-frias-portfolio.leaflessgnome512.chatgpt.site).

Painel web para gestão de frotas, com acompanhamento de veículos, motoristas e jornadas.

## Funcionalidades

- Indicadores de disponibilidade e quilometragem.
- Cadastro e busca de veículos.
- Controle de veículos em manutenção.
- Início e encerramento de jornadas com validação da quilometragem.
- Consulta de motoristas e exportação da frota em CSV.

## Tecnologias

Angular, TypeScript, SCSS, Supabase e MapLibre GL.

## Executar localmente

Na pasta principal, com Node.js e npm instalados:

```powershell
npm.cmd ci
npm.cmd start
```

Acesse http://localhost:4200.

**Conta de demonstração**

- E-mail: `demo@stormfleet.dev`
- Senha: `Storm123`

Sem banco de dados ou configuração adicional. O login é simulado e os registros ficam na sessão do navegador.

## Integração

Para usar os recursos integrados, configure um arquivo `.env` com base em `.env.example` e um Supabase próprio, incluindo o esquema de dados e as permissões necessárias. O projeto original não inclui o script completo do banco. Configure uma chave pública LocationIQ própria se precisar do preenchimento de endereços. As rotas do sistema integrado não são expostas na navegação da demonstração.

## Testes

```powershell
npm.cmd test
npm.cmd run build
```
