package com.ilmare.ilmare_back.shared;

// État du serveur, renvoyé par /api/status.
// Un « record » est une classe de données non modifiable : Java écrit lui-même le
// constructeur, les accesseurs, equals et toString. Spring le convertit en JSON.
public record server_status(String application, String database_name, String database_version) {
}
