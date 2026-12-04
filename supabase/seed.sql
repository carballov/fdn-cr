-- Datos de referencia de FDN Costa Rica (foto del 4 de diciembre de 2026).
-- Categorías, etiquetas, estadios y autores. Se puede correr varias veces (upsert por slug).
-- NO incluye publicaciones, videos, mensajes ni suscriptores: esos viven solo en Supabase.

insert into public.categories (name, slug) values
  ('Liga Tica', 'liga-tica'),
  ('Noticias', 'noticias'),
  ('Debate', 'debate'),
  ('Liga de Ascenso', 'ascenso'),
  ('Juveniles', 'juveniles'),
  ('Femenino', 'femenino')
on conflict (slug) do update set name = excluded.name;

insert into public.tags (slug, name, kind, keywords, espn_name) values
  ('saprissa', 'Saprissa', 'equipo', array['saprissa','morad']::text[], 'Saprissa'),
  ('herediano', 'Herediano', 'equipo', array['herediano','heredia','team','csh']::text[], 'Herediano'),
  ('alajuelense', 'Alajuelense', 'equipo', array['alajuelense','lda','manudo','liga deportiva']::text[], 'Alajuelense'),
  ('cartagines', 'Cartaginés', 'equipo', array['cartaginés','cartagines','cartago','brumos']::text[], 'Cartaginés'),
  ('sporting', 'Sporting San José', 'equipo', array['sporting']::text[], 'Sporting San José'),
  ('san-carlos', 'AD San Carlos', 'equipo', array['ad san carlos']::text[], 'AD San Carlos'),
  ('puntarenas', 'Puntarenas FC', 'equipo', array['puntarenas']::text[], 'Puntarenas FC'),
  ('inter-san-carlos', 'Inter de San Carlos', 'equipo', array['inter san carlos','inter de san carlos']::text[], 'Inter de San Carlos'),
  ('escorpiones', 'Escorpiones Belén', 'equipo', array['escorpiones']::text[], 'Escorpiones Belén'),
  ('perez-zeledon', 'Pérez Zeledón', 'equipo', array['pérez zeledón','perez zeledon']::text[], 'Pérez Zeledón'),
  ('seleccion', 'Selección de Costa Rica', 'equipo', array['selección','seleccion','la sele','sele','tricolor','costa rica vs','nations league']::text[], null),
  ('keylor-navas', 'Keylor Navas', 'jugador', array['keylor']::text[], null),
  ('futbol-europeo', 'Fútbol europeo', 'tema', array['champions','balón de oro','balon de oro','musiala','clásico en españa','ligas europeas']::text[], null),
  ('ascenso', 'Liga de Ascenso', 'tema', array['ascenso','liga de ascenso','segunda división','tercera división','limón united','linafa']::text[], null),
  ('juveniles', 'Juveniles', 'tema', array['juvenil','juveniles','u-12','u12','u-13','u13','u-14','u14','u-15','u15','u-16','u16','u-17','u17','u-19','u19','u-20','u20','sub-1','sub-2','alto rendimiento','ligas menores']::text[], null),
  ('femenino', 'Fútbol femenino', 'tema', array['femenin','jugadora','liga femenina','uniffut']::text[], null),
  ('juveniles-u12', 'Juveniles U-12', 'tema', array['u-12','u12','sub-12','sub 12']::text[], null),
  ('juveniles-u13', 'Juveniles U-13', 'tema', array['u-13','u13','sub-13','sub 13']::text[], null),
  ('juveniles-u14', 'Juveniles U-14', 'tema', array['u-14','u14','sub-14','sub 14']::text[], null),
  ('juveniles-u15', 'Juveniles U-15', 'tema', array['u-15','u15','sub-15','sub 15']::text[], null),
  ('juveniles-u16', 'Juveniles U-16', 'tema', array['u-16','u16','sub-16','sub 16']::text[], null),
  ('juveniles-u17', 'Juveniles U-17', 'tema', array['u-17','u17','sub-17','sub 17']::text[], null),
  ('juveniles-u19', 'Juveniles U-19', 'tema', array['u-19','u19','sub-19','sub 19']::text[], null),
  ('juveniles-u20', 'Juveniles U-20', 'tema', array['u-20','u20','sub-20','sub 20']::text[], null)
on conflict (slug) do update set name = excluded.name, kind = excluded.kind, keywords = excluded.keywords, espn_name = excluded.espn_name;

insert into public.stadiums (city, club, name, slug, photo_url, description) values
  ('Tibás, San José', 'Deportivo Saprissa', 'Estadio Ricardo Saprissa Aymá', 'ricardo-saprissa', null, 'Casa del Deportivo Saprissa, conocida como "La Cueva".'),
  ('Santa Bárbara, Heredia', 'Club Sport Herediano', 'Estadio Carlos Alvarado', 'carlos-alvarado', null, 'Estadio de Santa Bárbara de Heredia, casa del Club Sport Herediano.'),
  ('Limón', 'Fútbol limonense', 'Estadio Juan Gobán Quirós', 'juan-goban', null, 'Estadio de Limón, nombrado en honor a Juan Gobán Quirós, una de las primeras grandes figuras deportivas del Caribe costarricense.'),
  ('La Sabana, San José', 'Selección de Costa Rica', 'Estadio Nacional', 'estadio-nacional', null, 'Principal escenario de la Selección de Costa Rica.')
on conflict (slug) do update set city = excluded.city, club = excluded.club, name = excluded.name, photo_url = excluded.photo_url, description = excluded.description;

insert into public.authors (bio, name, role, slug, active, bio_draft, instagram, photo_url, sort_order) values
  ('Isaac no recuerda la primera vez que fue a un estadio, pero sabe que fue con su papá, seguramente para ver a Limón de visita ante Alajuelense o Carmelita. Siempre fue un amante del deporte, y del fútbol más que de nada; por eso, cuando en quinto año tocó elegir carrera, no lo dudó: periodismo deportivo, para estar cerca de lo que le gusta y por la admiración que siente por varios periodistas.

Orgullosamente de Santa Bárbara de Heredia, es florense «desde la cuna hasta el cajón», y aun así vive su pasión con realismo: le tira a Herediano cuando tiene que tirarle y reconoce a los demás equipos cuando lo merecen. Si tuviera que definirse, diría que es «sin pelos en la lengua».

Es de los que se quedan viendo el partido que nadie más ve. Sigue la Liga MX y el fútbol griego —Grecia es uno de los lugares que más quiere visitar, y le enamoró un fútbol infravalorado donde cada partido se vive como un clásico— y defiende el ascenso y las segundas divisiones, porque esos equipos tienen mucho más que contar de lo que se ve desde arriba. Por eso su cobertura favorita es la primera de FDN: la semifinal de Limón United, que llegó tan lejos que la gente de Cóbano los invitó al partido de vuelta. Sus referentes son el Dr. García y Christian Martinoli, y el partido que le hubiera gustado narrar es el Costa Rica–Grecia de cuartos de final del Mundial 2014, aunque admite que la narración de Mario McGregor es insuperable. Fuera de la cancha, su otra pasión es la música.

Estudiante avanzado de Periodismo en la Universidad Latina de Costa Rica y cofundador de FDN Costa Rica, quiere que quien lo lea o lo vea sienta una conexión con el equipo del que habla y la misma pasión con la que él lo cuenta.', 'Isaac Vargas', 'Cofundador y jefe de Redacción', 'isaac-vargas', true, true, 'isaac.vh_periodista', '/img/equipo/isaac-vargas.jpg', 2),
  ('Su primer recuerdo de fútbol es de la mano de su papá, en el estadio, viendo a Cartago quedar campeón en el 90 Minutos por la Vida. Desde pequeño el fútbol fue su pasión, y cuando el sueño de ser jugador profesional no se dio, encontró en el periodismo la forma de seguir unido al deporte.

Gabriel Sarceño, de San Joaquín de Flores, Heredia, es estudiante avanzado de Periodismo en la Universidad Latina de Costa Rica. En octubre de 2026 fundó FDN Costa Rica junto a Isaac Vargas: retomaron un primer proyecto que no había funcionado, esta vez con la visión de un medio de comunicación. Cubre la Liga Tica, el fútbol europeo y las selecciones.

Si tuviera que definirse en una palabra, sería «objetivo». Cree que un periodista debe ser objetivo y crítico, y quiere que quien vea o lea FDN confíe en que la información es segura y nunca amarillista. Del curso de Periodismo de Opinión se llevó una lección: la opinión es subjetiva, por eso necesita buenos argumentos y una tesis clara. Fuera de la cancha le apasiona la historia, y si pudiera narrar cualquier partido, elegiría el Costa Rica–Grecia del Mundial 2014.', 'Gabriel Sarceño', 'Fundador y jefe de contenido audiovisual', 'gabriel-sarceno', true, true, 'sarceno_periodista', '/img/equipo/gabriel-sarceno.jpg', 1)
on conflict (slug) do update set bio = excluded.bio, name = excluded.name, role = excluded.role, active = excluded.active, bio_draft = excluded.bio_draft, instagram = excluded.instagram, photo_url = excluded.photo_url, sort_order = excluded.sort_order;
