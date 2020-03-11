# Installation and Configuration for On-Premises Operation
The following sections explain how to install and configure Glencoe for on-premises operation.

On-premises operation and use are subject to individual license agreements.

## Requirements
### Operating system
Glencoe requires a Linux distribution for the x64 architecture. The setup and operation under Ubuntu 18.04 LTS (*bionic*) has been tested successfully. The following describes the installation and configuration on this operating system. On other compatible operating systems the setup may differ.

For the installation root rights (here using *sudo*) are required.

### Database connection
Glencoe can be started with or without a database connection. Users and their feature models can be stored in the database. The database can be either the relational DBMS PostgreSQL or the document-oriented DBMS CouchDB.

Users are authenticated via a local user management with email and password or via the Google OAuth 2.0 API. In both cases, the key-value store Redis is used to store the sessions.

If no database connection is required, the following sections can be skipped.

#### PostgreSQL
First, PostgreSQL 12.x must be installed:

[PostgreSQL](https://www.postgresql.org)

Then a database user with the rights to log in (LOGIN) and create databases (CREATEDB) should be created, e.g. via the web interface pgAdmin. Instructions can be found here:

[pgAdmin: Login/Group Role Dialog](https://www.pgadmin.org/docs/pgadmin4/4.18/role_dialog.html)

The user name and the chosen password will be needed later and should therefore be noted down.

#### CouchDB
You must first install CouchDB 2.x:

[CouchDB: Installation](http://docs.couchdb.org/en/stable/install)

Then a database user with administrator rights should be created, e.g. via the Fauxton web interface. Instructions can be found here:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

The user name and the chosen password will be needed later and should therefore be noted down.

#### Redis
Redis 5.x must be installed and configured if necessary:

[Redis: Quick Start](https://redis.io/topics/quickstart)

If access to Redis has been protected with a password, it should also be noted.

#### STMP server
An SMTP server is required to send e-mails to users within the local user management, e.g. [Postfix](http://www.postfix.org/). How to set up the required credentials is explained in the *STMP configuration file* section.

#### Google OAuth 2.0 API
Glencoe can optionally use the Google OAuth 2.0 API for user authentication in addition to local user management with email and password. How to set up the credentials required for this is explained in the *Google OAuth 2.0 configuration file* section.

### Process control system
The process control system [supervisor](http://supervisord.org) can be used to ensure that Glencoe is automatically started with the operating system and automatically restarted in the event of termination due to an error. This service must first be installed:

	sudo apt install supervisor

To ensure that the service has been successfully installed and is active, it can be (re-)started manually:

	sudo service supervisor restart

### Solver
The following command line tools are required for feature model analysis and are provided as compiled applications for 64-bit Linux operating systems:

* [clasp](https://potassco.org/clasp/)
* [microsat](https://github.com/glnc/microsat/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)
* [MiniSat](http://minisat.se/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [SPUR](https://github.com/ZaydH/spur)

Glencoe is delivered as an archive file. The archive must first be unpacked:

	mkdir glencoe
	tar -xzf glencoe.tgz -C glencoe
	cd glencoe

To copy the tools into the */usr/local/bin* directory and to install additional dependencies of the tools, a simple shell script is available in the *solvers* subdirectory of the unpacked archive:

	cd solvers
	sudo sh install.sh
	cd ..

## Installation
The recommended installation directory for Glencoe is */opt/glencoe*. The application must be copied there for the first time and must be given execute rights:

	sudo mkdir -p /opt/glencoe
	sudo cp glencoe-server /opt/glencoe
	sudo chmod +x /opt/glencoe/glencoe-server

Soll Glencoe mit Datenbankanbindung gestartet werden, müssen die Konfigurationsdateivorlagen in das Verzeichnis */etc/glencoe* kopiert werden:

	sudo mkdir -p /etc/glencoe
	sudo cp config/postgresql.example.json /etc/glencoe/postgresql.json
	sudo cp config/couchdb.example.json /etc/glencoe/couchdb.json
	sudo cp config/redis.example.json /etc/glencoe/redis.json
	sudo cp config/smtp.example.json /etc/glencoe/smtp.json
	sudo cp config/google-oauth2.example.json /etc/glencoe/google-oauth2.json

If Glencoe is to be started with a database connection, the configuration file templates must be copied to the */etc/glencoe* directory:

	sudo mkdir -p /etc/supervisor/conf.d
	sudo cp config/glencoe-server.conf /etc/supervisor/conf.d/glencoe-server.conf				# without database connection
	sudo cp config/glencoe-server-postgresql.conf /etc/supervisor/conf.f/glencoe-server.conf	# with connection to PostgreSQL
	sudo cp config/glencoe-server-couchdb.conf /etc/supervisor/conf.d/glencoe-server.conf		# with connection to CouchDB

### License file
A valid, individual license file is required to operate Glencoe. You will receive this file *glencoe.key* independently from the installation archive. It must be copied to the */etc/glencoe* directory:

	sudo cp ~/glencoe.key /etc/glencoe/glencoe.key

### SSL key pair
In addition, an SSL key pair in PEM format is required for operation in HTTPS mode:

[Ubuntu: Certificates](https://help.ubuntu.com/lts/serverguide/certificates-and-security.html.en)

The two certificate files *public.pem* and *private.pem* should be located in the directory */etc/ssl*.

## Execution without process control system
To test the installation, Glencoe can first be started manually (i.e. without a process control system):

	sudo ./glencoe server
		--license config/glencoe.key
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem
		--postgresql /etc/glencoe/postgresql.json # alternatively: --couchdb /etc/glencoe/couchdb.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

The following sections explain the command line arguments shown.

### License file
When starting Glencoe, a valid license file must always be specified:

	sudo ./glencoe-server --license config/glencoe.key [...]

### HTTP
If no HTTPS server is available, Glencoe can be delivered on port 80 via a pure HTTP server:

	cd /opt/glencoe
	sudo ./glencoe-server [...] --http

Optionally, a different port number can be specified:

	sudo ./glencoe-server [...] --http 8080

### HTTPS
For productive use, an encrypted transmission between the web application and the server is recommended for data protection reasons. For this purpose, Glencoe has a mode in which both an HTTPS server on port 443 and an HTTP server on port 80 are started. The HTTP server is only used to redirect an explicit request on port 80 to the HTTPS server using the HTTP status code 301.

An SSL key pair in PEM format is required (see above). The ports cannot be changed in this mode.

	sudo ./glencoe-server [...]
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem	

### Database connection
If you want to start Glencoe with a database connection, you must also set the command line arguments *--postgresql* or *--couchdb* as well as *--redis* and *--smtp*. You can also optionally set the command line argument *--google*. After each of these arguments the path to a configuration file must be specified:

	sudo ./glencoe-server [...]
		--postgresql /etc/glencoe/postgresql.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

Or with a connection to CouchDB:

	sudo ./glencoe-server [...]
		--couchdb /etc/glencoe/couchdb.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

#### PostgreSQL configuration file
The file referenced with the *--postgresql* argument must be a JSON file with the following connection properties:

	{
		"protocol": "TCP",
		"host": "localhost",
		"port": 5432,
		"username": "<YOUR_POSTGRESQL_ACCOUNT_NAME>",
		"password": "<YOUR_POSTGRESQL_ACCOUNT_PASSWORD>"
	}

The values of the properties must be adapted to your own PostgreSQL installation. In particular, the user name and password selected at the beginning must be entered here.

#### CouchDB configuration file
The file referenced with the *--couchdb* argument must be a JSON file with the following connection properties:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "<YOUR_COUCHDB_ADMIN_ACCOUNT_NAME>",
		"password": "<YOUR_COUCHDB_ADMIN_ACCOUNT_PASSWORD>"
	}

The values of the properties must be adjusted to fit your own CouchDB installation. In particular, the user name and password you selected at the beginning of the installation must be entered here.

#### Redis configuration file
The file referenced with the *--redis* argument must be a JSON file with the following connection properties:

	{
		"host": "localhost",
		"port": 6379,
		"password": "<YOUR_REDIS_PASSWORD>"
	}

The values of the properties must be adapted to your own Redis installation. If access to Redis was protected with a password, it must be entered as the value of the property *password*. Otherwise, the corresponding line must be deleted from the file.

#### STMP configuration file
The file referenced with the *--smtp* argument must be a JSON file with the following connection properties:

	{
		"from": "no-reply@<YOUR_GLENCOE_HOST>",
		"host": "<YOUR_SMTP_SERVER_HOST>",
		"port": 25,
		"username": "<YOUR_SMTP_ACCOUNT_NAME>",
		"password": "<YOUR_SMTP_ACCOUNT_PASSWORD>"
	}

The values of the properties must be adapted to your own STMP server. If the STMP server requires authentication, the authentication data must be entered as values of the properties *username* and *password*. Otherwise, the two lines must be deleted from the file.

#### Google OAuth 2.0 configuration file
The configuration file for Google's OAuth 2.0 API referenced with the *--google* argument must be a JSON file with the following properties:

	{
		"clientID": "<YOUR_GOOGLE_CLIENT_ID>",
		"clientSecret": "<YOUR_GOOGLE_CLIENT_SECRET>",
		"callbackURL": "https://<YOUR-GLENCOE-HOST>/account/google/callback"
	}

The values of the properties must be adjusted to match your Google OAuth 2.0 API credentials. Be sure to replace only the placeholders (including the angle brackets).

To create new Google OAuth 2.0 API credentials, you will first need a [Google Account](accounts.google.com/signup/v2/webcreateaccount). After logging in to the [Google Developers Console](https://console.developers.google.com), you must first create a [new project](https://console.developers.google.com/projectcreate) there. After selecting the created project, the credentials for a [new Google OAuth 2.0 Client ID](https://console.developers.google.com/apis/credentials) can be created:

![Google OAuth 2.0 API credentials](./assets/images/google-oauth2-credentials.en.png)
![Create new Google OAuth 2.0 Client ID](./assets/images/google-oauth2-clientid.en.png)

The values of the fields *clientID* (``<YOUR_GOOGLE_CLIENT_ID>``) and *clientSecret* (``<YOUR_GOOGLE_CLIENT_SECRET>``) in the above configuration file are displayed at the beginning of the creation dialog (*Client ID*, *Client secret*). The name of the client ID (*Release* in the screenshot) can be chosen freely.

The host on which Glencoe is to run must be entered twice in this dialog - once as *Authorized JavaScript origin* according to the schema ``https://<YOUR_GLENCOE_HOST>`` and also as *Authorized redirect URI* according to the schema ``https://<YOUR_GLENCOE_HOST>/account/google/callback``.

This redirect URI must also be entered as the value of the *callbackURL* field in the above configuration file.

## Execution with process control system
If the application has been installed in a directory other than the recommended one, or if one of the configuration, license or certificate files has been stored or renamed in a different directory, these file paths must first be adapted in the supervisor configuration file */etc/supervisor/conf.d/glencoe-server.conf*.

Glencoe can then also be started using the process control system:

	sudo supervisorctl reread
	sudo supervisorctl update

## Update
Before a version update, any running Glencoe processes must first be terminated. Afterwards, the executable application can be replaced and restarted (here using the process control system):

	sudo supervisorctl stop glencoe-server

	sudo cp glencoe-server /opt/glencoe

	sudo supervisorctl start glencoe-server

## Test
To ensure that the installation was successful, Glencoe can now be accessed in the web browser:

```https://<YOUR_GLENCOE_HOST>/webapp```
