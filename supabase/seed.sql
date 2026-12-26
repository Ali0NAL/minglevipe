-- Yalnızca yerel geliştirme: bildirimleri bu bilgisayardaki web sunucusu gönderir.
select vault.create_secret('http://host.docker.internal:3000/api/bildirim-gonder', 'deliver_url');
select vault.create_secret('yerel-gonderim-anahtari', 'deliver_secret');
