:: start-tunnel.bat
:: This script runs ngrok to expose local port 3000.
:: After starting, copy the HTTPS forwarding URL from the terminal output
:: and open https://<url>/receiver.html on your phone.

ngrok http 3000
