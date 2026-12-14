# 4. Rapport de questionnement

Ici on note les questions qu'on s'est posées pendant le projet, les solutions possibles et ce qu'on a choisi. Les chiffres viennent du fichier de la Gironde (33, 726 841 lignes), voir [01-exploration.md](01-exploration.md).

---

## Environnement

### Q1. Quel SGBD ?

On a pris **PostgreSQL 18** avec **pgAdmin**, le tout dans Docker.

- PostgreSQL permet de faire des triggers et des fonctions en PL/pgSQL, des `CHECK` avec des regex, et il a `UNIQUE NULLS NOT DISTINCT` dont on a eu besoin (voir Q18).
- Avec Docker, tout le monde a le même environnement et il suffit de faire `docker compose up -d`. La base est sur le port 5433 parce que le 5432 était déjà pris par notre autre projet (cinefile).

---

## Les entités

### Q2. Une ligne du CSV = une adresse ?

Non. 841 `id` apparaissent plusieurs fois avec des coordonnées différentes. Par exemple `33539_0190_00004` a un point « logement » et un point « entrée ». Une ligne correspond donc à une **position**.

On a donc fait une entité POSITION séparée, liée à ADRESSE en (1,1)–(1,N). Si on avait gardé une seule ligne par adresse, on aurait perdu des positions.

### Q3. Comment identifier une voie ?

On a hésité entre trois solutions :

| Solution | Problème |
|---|---|
| `id_fantoir` | vide pour 18,5 % des lignes (134 286) |
| `code_insee` + `nom_voie` | si la voie est renommée, l'identifiant change |
| début de `id` (`33063_0365`) | aucun, toujours rempli |

On a pris le début de `id` comme `id_voie`. `id_fantoir` reste dans la table mais en facultatif et `UNIQUE` (on a vérifié qu'aucun code FANTOIR n'est utilisé par deux voies).

### Q4. Clés naturelles ou `serial` ?

On a gardé les clés qui existent déjà (code INSEE, `id_voie`, `id_adresse`) parce que ce sont des identifiants officiels qui ne changent pas. Si on recharge le fichier, une adresse garde la même clé. Seule POSITION a une clé auto-incrémentée, parce qu'elle n'a pas d'identifiant dans la BAN.

Le défaut c'est que les clés en `varchar` prennent plus de place dans les index qu'un entier. Pour la France entière, on pourrait ajouter une clé `bigint` en plus.

### Q5. Faut-il une entité DÉPARTEMENT ?

Non, le département se retrouve avec les 2 premiers caractères du code INSEE. Une table avec juste le code ne servirait à rien. Ça deviendrait utile si on ajoutait le nom du département ou la région.

---

## Où placer les attributs

### Q6. Le code postal appartient à la commune ?

Au début on pensait que oui, mais non :
- Bordeaux a 5 codes postaux (33000, 33100, 33200, 33300, 33800) ;
- le code 33190 dessert 28 communes.

C'est donc une association N-N entre COMMUNE et CODE_POSTAL (`DESSERVIR`).

### Q7. Le code postal d'une adresse dépend de la voie ou de l'adresse ?

186 voies ont plusieurs codes postaux. Par exemple le Cours de l'Argonne à Bordeaux est à la fois en 33000 et en 33800. Donc le code postal est porté par l'**adresse**.

Ensuite il fallait vérifier que ce code postal dessert bien la commune de l'adresse. On avait deux idées :
- **ajouter `code_insee` dans ADRESSE** et faire une clé étrangère vers DESSERTE. Mais ça fait une donnée en double (on l'a déjà via la voie), donc ce n'est plus en 3FN ;
- **faire un trigger** qui va vérifier dans DESSERTE. C'est ce qu'on a choisi. On a ajouté un deuxième trigger qui empêche de supprimer une desserte encore utilisée.

### Q8. Où mettre `libelle_acheminement` ?

Le libellé dépend du couple (commune, code postal), pas de la commune seule ni du code postal seul. On l'a donc mis dans l'association DESSERVIR.

On a trouvé une seule exception sur 541 couples : Lège-Cap-Ferret en 33970 est écrit « LEGE CAP FERRET » 5 651 fois et « LEGE-CAP-FERRET » 3 fois. C'est une faute de frappe, on garde la version la plus fréquente.

### Q9. `certification_commune` concerne la commune ?

Non, malgré le nom. Dans 155 communes sur 534, certaines adresses sont certifiées et d'autres non. C'est donc un attribut de l'adresse.

### Q10. Faut-il garder les anciennes communes ?

Au début on en avait fait une entité ANCIENNE_COMMUNE. Mais 97 % des lignes n'en ont pas (il y en a seulement 15 dans la Gironde, par exemple Caudéran rattachée à Bordeaux), et le brief n'en a pas besoin. Pour garder un MCD simple, on l'a **enlevée**.

Si on voulait la remettre, il faudrait la lier à l'adresse et pas à la voie, parce que 27 voies passent sur deux anciennes communes.

### Q11. L'indice de répétition : texte libre ou liste fermée ?

On voulait faire une liste (bis, ter, quater…) mais il y a 426 valeurs différentes dans le fichier : `bis`, `BIS`, `a`, `B`, `appt 12`, `a lot 15`, `1 à 6`… Une liste fermée aurait refusé des vraies adresses.

On a donc laissé du texte libre, mais un trigger le met en minuscules et enlève les espaces (`' BIS '` devient `bis`). On a vérifié que ça ne crée pas de doublons.

### Q12. Source et type de position : CHECK ou table ?

| Solution | Avantage | Inconvénient |
|---|---|---|
| texte libre | simple | on peut écrire n'importe quoi |
| `CHECK (... IN (...))` | contrôle les valeurs | pour ajouter une valeur il faut modifier la table |
| table de référence | contrôle les valeurs, on ajoute une valeur avec un `INSERT` | une jointure en plus |

Au début on avait fait des tables de référence, mais ça faisait deux entités en plus avec un seul attribut chacune. On a finalement choisi :
- **un `CHECK` pour la source** : il n'y a que 4 valeurs (commune, cadastre, arcep, inconnue) et elles changent rarement. Une source vide devient `inconnue` ;
- **du texte libre pour le type de position** : c'est juste une info, et il peut être vide (6 693 lignes).

### Q13. Et les parcelles cadastrales ?

Dans le CSV c'est une liste `a|b|c` dans une seule colonne. On ne pouvait pas la garder telle quelle (pas en 1FN), et pour bien faire il aurait fallu une table de liaison en plus. Comme le brief porte sur les adresses et pas sur le cadastre, on l'a **enlevée**.

On a quand même noté des erreurs dans cette colonne : 56 lignes utilisent `I` au lieu de `|`, et certains identifiants font 15 caractères au lieu de 14 ou contiennent un espace.

### Q14. Garder `x` / `y` alors qu'on a déjà `lon` / `lat` ?

On pourrait recalculer `x` et `y` à partir de `lon` et `lat`, mais il faudrait PostGIS. Sans ça, on ne peut pas le faire en SQL. On les a donc gardés, même si ce n'est pas parfait au niveau normalisation.

### Q15. Et `nom_afnor` ?

Ça ressemble au nom de voie en majuscules sans accents, mais La Poste fait aussi des abréviations et coupe à 32 caractères. On ne peut pas le recalculer de façon sûre, donc on l'a gardé dans VOIE.

### Q16. Des colonnes enlevées ?

`alias`, parce qu'elle est toujours vide. On a aussi enlevé les anciennes communes (Q10) et les parcelles (Q13).

---

## Contraintes

### Q17. Le code postal peut être vide ?

Dans la Gironde il est toujours rempli. Mais on l'a laissé facultatif (0,1) parce que :
- la BAN ne garantit pas qu'il soit toujours là ;
- le brief demande de trouver les adresses sans code postal ;
- un `NOT NULL` pourrait bloquer l'import d'un autre département.

### Q18. Comment repérer une adresse en double ?

Sur une voie, le couple (numéro, rep) est unique. On a mis une contrainte `UNIQUE NULLS NOT DISTINCT`. Sans le `NULLS NOT DISTINCT`, PostgreSQL considère que deux NULL sont différents, donc il accepterait deux fois le « 12 » sans bis sur la même voie.

### Q19. Le nom de commune peut servir de clé ?

Non. Dans la Gironde il n'y a pas deux communes avec le même nom, mais en France oui (il y a plusieurs *Saint-Martin* par exemple). Donc on identifie toujours une commune par son code INSEE.

---

## Performance

### Q20. Quels index ?

PostgreSQL ne crée pas d'index sur les clés étrangères tout seul, donc on les a ajoutés. En plus :
- un index sur `lower(nom_commune)` pour chercher une commune par son nom ;
- l'index de la contrainte unique (voie, numéro, rep), qui sert aussi à trier les adresses par voie ;
- un index trigramme sur le nom de voie pour les recherches `LIKE '%mot%'`. Sur un seul département, PostgreSQL ne s'en sert pas forcément car la table est petite, mais ce serait utile pour toute la France.

---

## Ce qu'on n'a pas eu le temps de faire

- **Importer les données** : charger le CSV dans une table brute puis remplir nos tables avec une procédure.
- **Requêtes d'analyse** : adresses d'une commune, nombre d'adresses par commune, recherche dans les noms de voie, adresses sans code postal.
- **PostGIS** : pour faire des recherches par distance et ne plus avoir besoin de `x` / `y`.
- **Toute la France** (26 millions de lignes) : il faudrait découper les tables par département.
