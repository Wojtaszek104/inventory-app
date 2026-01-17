INSERT INTO categories (id, name) VALUES
(1, 'Sci-fi'),
(2, 'Fantasy'),
(3, 'Horror'),
(4, 'Romans'),
(5, 'Kryminał'),
(6, 'Thriller'),
(7, 'Western'),
(8, 'Dystopia'),
(9, 'Historyczny'),
(10, 'Literatura faktu'),
(11, 'Nieznana'),
(12, 'Familijne'),
(13, 'Psychologia'),
(14, 'Samorozwój');

-- Set the postgres sequence to the correct value
SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories));

INSERT INTO items (id, name, description, quantity) VALUES 
(1, 'Diuna', 'Powieść science fiction autorstwa amerykańskiego pisarza Franka Herberta, pierwotnie opublikowana jako dwie osobne serie w magazynie Analog.', 1),
(2, 'Hobbit', 'Powieść fantasy autorstwa angielskiego pisarza J. R. R. Tolkiena. Została opublikowana 21 września 1937 roku, zdobywając szerokie uznanie krytyków.', 2),
(3, 'Drakula', 'Powieść gotycka z 1897 roku autorstwa irlandzkiego pisarza Brama Stokera. Wprowadziła postać hrabiego Drakuli i ustanowiła wiele konwencji późniejszej fantastyki wampirycznej.', 7),
(4, 'Duma i uprzedzenie', 'Powieść romantyczna z 1813 roku napisana przez Jane Austen.', 10),
(5, 'Pies Baskerville''ów', 'Powieść detektywistyczna autorstwa Sir Arthura Conana Doyle''a. Była publikowana w odcinkach w magazynie The Strand od sierpnia 1901 do kwietnia 1902 roku.', 0),
(6, 'Harry Potter i Kamień Filozoficzny', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Pierwsza powieść z serii o Harrym Potterze i debiutancka powieść Rowling.', 3),
(7, 'Roland', 'Powieść fantasy autorstwa amerykańskiego pisarza Stephena Kinga. Jest to pierwszy tom z serii Mroczna Wieża.', 40),
(8, '1984', 'Dystopijna powieść science fiction autorstwa angielskiego pisarza George''a Orwella.', 2),
(9, 'Dziennik Anne Frank', 'Dziennik Anne Frank to książka zawierająca zapiski z holenderskojęzycznego dziennika, który prowadziła Anna Frank podczas ukrywania się przez dwa lata.', 20),
(10, 'Sztuka wojny', 'Starożytny chiński traktat wojskowy datowany na późny okres Wiosen i Jesieni (około V wieku p.n.e.). Dzieło przypisywane starożytnemu chińskiemu strategowi wojskowemu Sun Tzu ("Mistrz Sun", także pisane Sunzi), składa się z 13 rozdziałów.', 6),
(11, 'Książę', 'Traktat polityczny z XVI wieku autorstwa włoskiego dyplomaty i teoretyka polityki Niccolò Machiavelliego. Z jego korespondencji wynika, że wersja została rozpowszechniona w 1513 roku, używając łacińskiego tytułu De Principatibus (O księstwach). Jednak drukowana wersja została opublikowana dopiero w 1532 roku, pięć lat po śmierci Machiavelliego. Zrobiono to za zgodą papieża Medyceusza Klemensa VII, ale "dużo wcześniej, właściwie od pierwszego pojawienia się Księcia w rękopisie, wokół jego pism toczyły się kontrowersje.', 5),
(12, 'Republika', 'Dialog socraticzny, napisany przez Platona około 375 roku p.n.e., dotyczący sprawiedliwości (δικαιοσύνη), porządku i charakteru sprawiedliwego państwa-miasta.', 14),
(13, 'Sztuka Kochania', 'Łaciński poemat autorstwa rzymskiego poety Owidiusza. Pierwsza księga poematu zawiera inwokację i opis osobistej sytuacji Owidiusza. Mówi, że jest niepraktyczny i potrzebuje porad miłosnych. Adresuje', 32),
(14, 'Tajemnice Wszechświata', 'Eksploracja najbardziej intrygujących zagadek kosmosu.', 3),
(15, 'Historia Starożytnego Egiptu', 'Podróż przez 3000 lat historii jednej z najstarszych cywilizacji.', 4),
(16, 'Sztuka Medytacji', 'Praktyczny przewodnik po technikach medytacyjnych.', 2),
(17, 'Wielkie Wojny Świata', 'Analiza największych konfliktów zbrojnych w historii ludzkości.', 1),
(18, 'Kuchnia Włoska', 'Przepisy na najpopularniejsze dania kuchni włoskiej.', 5),
(19, 'Podstawy Programowania', 'Wprowadzenie do programowania dla początkujących.', 0),
(20, 'Filozofia Wschodu', 'Studium kluczowych koncepcji filozofii wschodnich.', 3),
(21, 'Podróże Marzeń', 'Przewodnik po najpiękniejszych miejscach na Ziemi.', 4),
(22, 'Sekrety Ogrodnictwa', 'Poradnik dla miłośników ogrodnictwa.', 2),
(23, 'Nowoczesne Technologie', 'Przegląd najnowszych osiągnięć technologicznych.', 1),
(24, 'Historia Sztuki', 'Kompedium wiedzy o najważniejszych okresach i dziełach w historii sztuki.', 5),
(25, 'Psychologia Codzienna', 'Jak zrozumieć siebie i innych na co dzień.', 0),
(26, 'Joga dla Początkujących', 'Krok po kroku do zdrowego ciała i umysłu.', 3),
(27, 'Zagadki Matematyczne', 'Zbiór ciekawych problemów matematycznych do rozwiązania.', 4),
(28, 'Fizyka Kwantowa', 'Wprowadzenie do zasad i teorii fizyki kwantowej.', 2),
(29, 'Kuchnia Azjatycka', 'Przepisy na autentyczne dania kuchni azjatyckiej.', 1),
(30, 'Ekonomia dla Każdego', 'Podstawy ekonomii w przystępny sposób.', 5),
(31, 'Tajemnice Ludzkiego Mózgu', 'Najnowsze odkrycia w badaniach nad mózgiem.', 0),
(32, 'Podstawy Fotografii', 'Poradnik dla początkujących fotografów.', 3),
(33, 'Świat Zwierząt', 'Fascynujący świat fauny z całego globu.', 4),
(34, 'Rozwój Osobisty', 'Jak osiągnąć sukces i spełnienie w życiu.', 2),
(35, 'Historia Muzyki', 'Od starożytności do współczesności.', 1),
(36, 'Filozofia Zachodu', 'Analiza głównych nurtów filozoficznych Zachodu.', 5),
(37, 'Literatura Klasyczna', 'Najważniejsze dzieła literatury klasycznej.', 0),
(38, 'Astrologia dla Każdego', 'Podstawy astrologii i interpretacja horoskopów.', 3),
(39, 'Świat Roślin', 'Przewodnik po niezwykłym świecie flory.', 4),
(40, 'Podstawy Rysunku', 'Techniki i ćwiczenia dla początkujących artystów.', 2),
(41, 'Robotyka', 'Wprowadzenie do budowy i programowania robotów.', 1),
(42, 'Zdrowe Odżywianie', 'Jak jeść zdrowo i smacznie.', 5),
(43, 'Kosmos', 'Odkrywanie tajemnic wszechświata.', 0),
(44, 'Sport i Fitness', 'Przewodnik po zdrowym stylu życia i ćwiczeniach.', 3),
(45, 'Psychologia Dziecka', 'Zrozumieć rozwój i potrzeby dziecka.', 4),
(46, 'Ekologia', 'Jak dbać o środowisko naturalne.', 2),
(47, 'Historia Europy', 'Od starożytności do współczesności.', 1),
(48, 'Mitologia Grecka', 'Opowieści o bogach i bohaterach starożytnej Grecji.', 5),
(49, 'Marketing', 'Podstawy i strategie skutecznego marketingu.', 0),
(50, 'Kuchnia Francuska', 'Przepisy na klasyczne dania kuchni francuskiej.', 3),
(51, 'Historia Ameryki', 'Od prehistorii do czasów współczesnych.', 4),
(52, 'Etyka', 'Wprowadzenie do zagadnień etycznych i moralnych.', 2),
(53, 'Sztuka Wojny', 'Analiza strategii wojskowych na przestrzeni wieków.', 1),
(54, 'Literatura Współczesna', 'Przegląd najważniejszych dzieł literatury współczesnej.', 5),
(55, 'Astronomia', 'Podstawy i najnowsze odkrycia astronomiczne.', 0),
(56, 'Kuchnia Polska', 'Tradycyjne przepisy kuchni polskiej.', 3),
(57, 'Historia Azji', 'Przegląd dziejów Azji od starożytności do dziś.', 4),
(58, 'Sztuka Teatru', 'Historia i techniki teatralne.', 2),
(59, 'Podstawy Chemii', 'Wprowadzenie do chemii dla początkujących.', 1),
(60, 'Filozofia Religii', 'Analiza różnych podejść do religii i duchowości.', 5),
(61, 'Sztuka Fotografii', 'Zaawansowane techniki fotograficzne.', 0),
(62, 'Podstawy Ekonomii', 'Wprowadzenie do ekonomii dla każdego.', 3),
(63, 'Historia Nauki', 'Rozwój nauki na przestrzeni wieków.', 4),
(64, 'Podróże i Przygody', 'Zbiór niezwykłych historii podróżniczych.', 2),
-- Seria harry potter 
(65, 'Harry Potter i Czara Ognia', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Czwarta powieść z serii o Harrym Potterze.', 2),
(66, 'Harry Potter i Zakon Feniksa', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Piąta powieść z serii o Harrym Potterze.', 0),
(67, 'Harry Potter i Książę Półkrwi', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Szósta powieść z serii o Harrym Potterze.', 1),
(68, 'Harry Potter i Insygnia Śmierci', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Siódma powieść z serii o Harrym Potterze.', 3),
(69, 'Harry Potter i Przeklęte Dziecko', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Osiemnasta powieść z serii o Harrym Potterze.', 3),
(70, 'Harry Potter i Komnata Tajemnic', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Druga powieść z serii o Harrym Potterze.', 6),
(71, 'Harry Potter i Więzień Azkabanu', 'Powieść fantasy napisana przez brytyjską pisarkę J. K. Rowling. Trzecia powieść z serii o Harrym Potterze.', 3),
(72, 'Tajemnice Wiary', 'Brak opisu.', 11);

-- Set the postgres sequence to the correct value
SELECT setval(pg_get_serial_sequence('items', 'id'), (SELECT MAX(id) FROM items));

INSERT INTO itemsCategories (item_id, category_id) VALUES 
  (1, 1),
  (1, 8),
  (2, 2),
  (3, 3),
  (3, 1),
  (4, 4),
  (5, 5),
  (6, 2),
  (7, 6),
  (8, 8),
  (9, 10),
  (10, 10),
  (11, 10),
  (12, 10),
  (13, 10),
  -- Harry potter: Fantasy i familijne 
  (65, 2),
  (66, 2),
  (67, 2),
  (68, 2),
  (69, 2),
  (70, 2),
  (71, 2),
  (65, 12),
  (66, 12),
  (67, 12),
  (68, 12),
  (69, 12),
  (70, 12),
  (71, 12),
  -- 14 - 64
  (14, 10),
  (15, 9),
  (16, 14),
  (17, 9),
  (18, 10),
  (19, 10),
  (20, 10),
  (21, 10),
  (22, 10),
  (23, 10),
  (24, 9),
  (25, 13),
  (26, 14),
  (27, 10),
  (28, 10),
  (29, 10),
  (30, 10),
  (31, 10),
  (32, 10),
  (33, 10),
  (34, 14),
  (35, 9),
  (36, 9),
  (37, 9),
  (38, 10),
  (39, 10),
  (40, 10),
  (41, 10),
  (42, 10),
  (43, 10),
  (44, 12),
  (45, 13),
  (46, 10),
  (47, 9),
  (48, 9),
  (49, 10),
  (50, 10),
  (51, 9),
  (52, 10),
  (53, 9),
  (54, 9),
  (55, 10),
  (56, 10),
  (57, 9),
  (58, 9),
  (59, 10),
  (60, 10),
  (61, 10),
  (62, 10),
  (63, 10),
  (64, 10),
  (72, 11);


-- select all categories which are not in itemsCategories and insert them as
-- unknown
INSERT INTO itemsCategories (item_id, category_id)
SELECT items.id, 11
FROM items
LEFT JOIN itemsCategories ON items.id = itemsCategories.item_id
WHERE itemsCategories.item_id IS NULL;


-- Set the postgres sequence to the correct value
SELECT setval(pg_get_serial_sequence('itemsCategories', 'item_id'), (SELECT MAX(item_id) FROM itemsCategories));

INSERT INTO authors (id, name) VALUES
  (1, 'Frank Herbert'),
  (2, 'J. R. R. Tolkien'),
  (3, 'Bram Stoker'),
  (4, 'Jane Austen'),
  (5, 'Sir Arthur Conan Doyle'),
  (6, 'J. K. Rowling'),
  (7, 'Stephen King'),
  (8, 'George Orwell'),
  (9, 'Anne Frank'),
  (10, 'Sun Tzu'),
  (11, 'Niccolò Machiavelli'),
  (12, 'Plato'),
  (13, 'Ovid'),
  (14, 'Autor nieznany');

-- Set the postgres sequence to the correct value
SELECT setval(pg_get_serial_sequence('authors', 'id'), (SELECT MAX(id) FROM authors));

INSERT INTO itemsAuthors (item_id, author_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3),
  (4, 4),
  (5, 5),
  (6, 6),
  (7, 7),
  (8, 8),
  (9, 9),
  (10, 10),
  (11, 11),
  (12, 12),
  (13, 13),
  (65, 6),
  (66, 6),
  (67, 6),
  (68, 6),
  (69, 6),
  (70, 6),
  (71, 6);

-- select all authors which arent in itemsAuthors and insert them as unknown
-- author
INSERT INTO itemsAuthors (item_id, author_id)
SELECT items.id, 14
FROM items
LEFT JOIN itemsAuthors ON items.id = itemsAuthors.item_id
WHERE itemsAuthors.item_id IS NULL;

-- Set the postgres sequence to the correct value
SELECT setval(pg_get_serial_sequence('itemsAuthors', 'item_id'), (SELECT MAX(item_id) FROM itemsAuthors));
