# Painel administrativo Byte Vision

## Configuração obrigatória do Firebase
1. Crie/abra seu projeto em https://console.firebase.google.com/.
2. Ative Authentication > Sign-in method > Email/Password.
3. Em Authentication > Users, crie o usuário administrador com senha forte.
4. Adicione um app Web e copie a configuração para `js/firebase-config.js`.
5. Crie o Firestore e ative o Storage.
6. Publique `firestore.rules` em Firestore > Rules e `storage.rules` em Storage > Rules.
7. No Firestore, crie a coleção `admins` e um documento com ID exatamente igual ao UID do administrador criado em Authentication. Pode conter `role: "admin"`. Não dê permissão para clientes criarem documentos nessa coleção.

## Teste e publicação
Execute com Live Server (não abra pelo protocolo file://). Acesse `/admin/login.html`, entre e cadastre projetos. Marque "Publicar no site" para exibir na página inicial. Envie os arquivos atualizados ao GitHub e publique normalmente no GitHub Pages.

## Segurança
A configuração pública do Firebase não substitui as regras de segurança. As regras fornecidas permitem gravação apenas a usuários com documento `admins/{uid}`. Não compartilhe a senha administrativa. O painel só funcionará depois de configurar os dados reais do Firebase e publicar as regras.
