-- los avatares llegan hasta av-51 (y habrá más): ampliar el rango permitido
alter table perfil drop constraint if exists perfil_avatar_check;
alter table perfil add constraint perfil_avatar_check check (avatar between 0 and 199);
