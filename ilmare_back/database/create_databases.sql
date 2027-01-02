-- Crée l'utilisateur et les deux bases d'Ilmarë. À exécuter une seule fois,
-- avec l'utilisateur postgres, dans « SQL Shell (psql) ».
-- Les tables, elles, sont créées par le serveur à son démarrage (scripts Flyway).

-- Les lignes qui commencent par « \ » sont des commandes de psql, pas du SQL.
\encoding UTF8
-- Arrête le script à la première erreur
\set ON_ERROR_STOP on

-- L'application n'utilise pas le compte administrateur « postgres »
CREATE ROLE ilmare LOGIN;

-- La vraie base
CREATE DATABASE ilmare OWNER ilmare ENCODING 'UTF8' TEMPLATE template0;
-- La base des tests automatiques, sans données réelles
CREATE DATABASE ilmare_test OWNER ilmare ENCODING 'UTF8' TEMPLATE template0;

-- Demande le mot de passe de l'utilisateur ilmare (rien ne s'affiche pendant la saisie)
\password ilmare
