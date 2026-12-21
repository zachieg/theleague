-- DPL 2026 season data, exported from the live site on 2026-12-21.
-- Run AFTER schema.sql. Safe to re-run: existing rows with the same id are replaced.
-- For a new season you can skip this and enter new teams in commissioner mode.

-- app_config: 1 rows
insert into public.app_config (id, current_week, week_date_range, is_playoffs, group_names) values
  ('main', 1, 'January 12-18, 2026', false, array['A','B','C','D','E','F','G','H']::text[])
on conflict (id) do update set current_week = excluded.current_week, week_date_range = excluded.week_date_range, is_playoffs = excluded.is_playoffs, group_names = excluded.group_names;

-- teams: 32 rows
insert into public.teams (id, player1, player2, odds, wins, losses, games_won, games_lost, team_group) values
  ('31', 'BMa', 'Bola', 1450, 0, 0, 0, 0, 'D'),
  ('17', 'Londono', 'Devan', 700, 0, 0, 0, 0, 'E'),
  ('16', 'Meretsky', 'Arizpe', 650, 0, 0, 0, 0, 'B'),
  ('19', 'Tal', 'Hakan', 800, 0, 0, 0, 0, 'F'),
  ('24', 'Roth', 'Fardon', 850, 0, 0, 0, 0, 'G'),
  ('26', 'Nate', 'Matthew', 1000, 0, 0, 0, 0, 'B'),
  ('29', 'Saul', 'Klineman', 1750, 0, 0, 0, 0, 'H'),
  ('21', 'Ryan', 'Domingo', 850, 0, 0, 0, 0, 'C'),
  ('30', 'Adi', 'Bena', 1750, 0, 0, 0, 0, 'F'),
  ('20', 'Truman', 'Jeb', 850, 0, 0, 0, 0, 'G'),
  ('32', 'Dominic', 'Pratham', 900, 0, 0, 0, 0, 'D'),
  ('27', 'Lanier', 'Stein', 1000, 0, 0, 0, 0, 'C'),
  ('18', 'Austin', 'Fran', 850, 0, 0, 0, 0, 'C'),
  ('22', 'Jaisal', 'Nico', 1200, 0, 0, 0, 0, 'E'),
  ('25', 'Beckett', 'Sean', 1000, 0, 0, 0, 0, 'F'),
  ('2', 'Will', 'Lesinski', 140, 0, 0, 0, 0, 'E'),
  ('1', 'Dave', 'Zach', -125, 0, 0, 0, 0, 'A'),
  ('23', 'AK', 'Hart', 600, 0, 0, 0, 0, 'E'),
  ('4', 'Bl''', 'Cracka', 140, 0, 0, 0, 0, 'B'),
  ('6', 'Somolly', 'Zukerman', 240, 0, 0, 0, 0, 'G'),
  ('3', 'Harrison', 'Ellis', 145, 0, 0, 0, 0, 'F'),
  ('5', 'Max', 'Stadt', 230, 0, 0, 0, 0, 'C'),
  ('8', 'Saif', 'Stevo', 260, 0, 0, 0, 0, 'D'),
  ('7', 'Narc Chucc', 'Berk', 250, 0, 0, 0, 0, 'H'),
  ('9', 'Titty', 'Saahil', 350, 0, 0, 0, 0, 'H'),
  ('11', 'Stiefel', 'Sheward', 400, 0, 0, 0, 0, 'G'),
  ('10', 'Leo', 'Toby', 350, 0, 0, 0, 0, 'B'),
  ('12', 'Isaac', 'Hamlin', 350, -3, 0, 0, 0, 'D'),
  ('13', 'Niklas', 'Rohin', 450, 0, 0, 0, 0, 'A'),
  ('15', 'Pashby', 'Cox', 450, 0, 0, 0, 0, 'H'),
  ('14', 'Trussler', 'Gomez', 600, 0, 0, 0, 0, 'A'),
  ('28', 'Kish', 'Weller', 1250, 0, 0, 0, 0, 'A')
on conflict (id) do update set player1 = excluded.player1, player2 = excluded.player2, odds = excluded.odds, wins = excluded.wins, losses = excluded.losses, games_won = excluded.games_won, games_lost = excluded.games_lost, team_group = excluded.team_group;

-- matchups: 8 rows
insert into public.matchups (id, team1_id, team2_id, score1, score2, games_won1, games_won2, status, match_date, match_time, week, match_group) values
  ('m1', '14', '13', 2, 1, 2, 1, 'final', '2026-01-06', null, 1, 'A'),
  ('m2', '1', '28', 2, 0, 2, 0, 'final', '2026-01-06', null, 1, 'A'),
  ('m3', '4', '16', 2, 0, 2, 0, 'final', '2026-01-06', null, 1, 'B'),
  ('m4', '10', '26', 0, 0, 0, 0, 'upcoming', '2026-01-07', '7:00 PM', 1, 'B'),
  ('m5', '27', '5', 0, 2, 0, 2, 'final', '2026-01-06', null, 1, 'C'),
  ('m6', '21', '18', 0, 0, 0, 0, 'upcoming', '2026-01-08', '8:00 PM', 1, 'C'),
  ('m7', '12', '31', 2, 0, 2, 0, 'final', '2026-01-06', null, 1, 'D'),
  ('m8', '32', '8', 0, 1, 0, 1, 'live', '2026-01-05', '9:00 PM', 1, 'D')
on conflict (id) do update set team1_id = excluded.team1_id, team2_id = excluded.team2_id, score1 = excluded.score1, score2 = excluded.score2, games_won1 = excluded.games_won1, games_won2 = excluded.games_won2, status = excluded.status, match_date = excluded.match_date, match_time = excluded.match_time, week = excluded.week, match_group = excluded.match_group;

-- rankings: 32 rows
insert into public.rankings (team_id, rank, previous_rank, notes) values
  ('1', 1, 1, 'Kenneth Walker & Zach Charbonnet'),
  ('8', 2, 2, 'Need UN peacekeepers to supervise their games'),
  ('4', 3, 3, 'The bowler and the ''cracka'),
  ('3', 4, 4, 'Packers suck'),
  ('15', 5, 5, 'Need these guys for SnowBowl'),
  ('6', 6, 6, 'Most likely to open up a Learing Center in Minneapolis'),
  ('11', 7, 7, 'Sophomore dark horse?'),
  ('7', 8, 8, 'We carry the flame'),
  ('22', 9, 9, 'Chill dudes'),
  ('14', 10, 10, 'Ron DeSantis target voters'),
  ('13', 11, 11, 'Big Bird and Snuffalufagous vibes'),
  ('23', 12, 12, 'How did this transpire?'),
  ('16', 13, 13, 'Long way from Fox''s ZBT'),
  ('19', 14, 14, 'The two-state solution'),
  ('9', 15, 15, 'Nice paddle designs'),
  ('2', 16, 16, 'Pulled a Monica Lewinsky on Misha'),
  ('12', 17, 17, 'Big fans of Wasians'),
  ('28', 18, 18, 'Didn''t know u guys were boys like that'),
  ('10', 19, 19, 'Definitely fucking on their floor together'),
  ('20', 20, 20, 'Lowkey this year''s Jaisal/Nico'),
  ('5', 21, 21, 'Can''t tell if they like dpong'),
  ('31', 22, 22, 'Goy bankers'),
  ('18', 23, 23, 'Jacuzzi'),
  ('25', 24, 24, 'KGB agents'),
  ('24', 25, 25, 'Jake/Hoag rematch...'),
  ('30', 26, 26, 'Zohran fan club'),
  ('17', 27, 27, 'I hate the phone'),
  ('21', 28, 28, 'Pregamed dpong game with a Four Loco'),
  ('26', 29, 29, 'Temu Jonah&Lesinski'),
  ('32', 30, 30, 'Pratham looks chill on his IG profile pic'),
  ('29', 31, 31, 'Why do u work for OCS?'),
  ('27', 32, 32, 'Just maple, not maple syrup')
on conflict (team_id) do update set rank = excluded.rank, previous_rank = excluded.previous_rank, notes = excluded.notes;

-- weekly_lines: 3 rows
insert into public.weekly_lines (id, matchup_id, team1_odds, team2_odds, spread) values
  ('wl1', 'm4', -120, 100, null),
  ('wl2', 'm6', 150, -180, null),
  ('wl3', 'm8', 1000, -2000, null)
on conflict (id) do update set matchup_id = excluded.matchup_id, team1_odds = excluded.team1_odds, team2_odds = excluded.team2_odds, spread = excluded.spread;

-- bets: 0 rows

-- promos: 13 rows
insert into public.promos (id, title, description, odds, active) values
  ('__SYSTEM_FUTURES_PLAYOFFS__', 'SYSTEM_CONFIG', '[{"id":"1","team":"Zach/David","odds":-225},{"id":"5","team":"Sam/Zoller","odds":170},{"id":"7","team":"Harrison/Ellis","odds":205},{"id":"3","team":"Stephen/Saif","odds":350},{"id":"6","team":"Hoag/Jake","odds":1250},{"id":"9","team":"Stiefel/Sheward","odds":0},{"id":"4","team":"Pashby/Cox","odds":0},{"id":"14","team":"NarcChuck","odds":0},{"id":"8","team":"Jaisal/Nico","odds":0},{"id":"10","team":"Jart/Ape","odds":0},{"id":"11","team":"Titty/Saahil","odds":0},{"id":"13","team":"Trussler/Gomez","odds":0},{"id":"16","team":"Meretsky/Arizpe","odds":0},{"id":"15","team":"Tal/Hakan","odds":0},{"id":"12","team":"Niklas/Rohin","odds":0},{"id":"2","team":"Will/Lesinski","odds":0}]', null, false),
  ('p4', 'Upset Special', '2x payout on 5+ seed beating a 1-2 seed', null, false),
  ('p1768161984095', 'Naked Mile Multiplier', 'Get 2x payout for all matches that include a naked mile.', '', true),
  ('p1768162052858', 'Daddy''s Money', 'Get 10% boost when you bet on your big or little to win their matchup.', '', true),
  ('p1768162190605', 'Think Big', 'Bet on your big or little to win it all and earn a 10% odds boost', '', true),
  ('__SYSTEM_WEEKLY_LINES__', 'SYSTEM_CONFIG', '[{"id":"1","team1":"Somolly Zukerman","team2":"Roth/Fardon","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"2","team1":"BK/Ape","team2":"Austin/Fran","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"3","team1":"Saif/Stevo","team2":"Londono/Devan","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"4","team1":"Adi/Bena","team2":"Niklas/Rohin","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"5","team1":"Bl''cracka","team2":"Stiefel/Sheward","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"6","team1":"Saul/Klineman","team2":"Beckett/Sean","team1Odds":"+118","team2Odds":"-215","week":1},{"id":"7","team1":"Will/Lesinski","team2":"Meretsky/Arizpe","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"8","team1":"Isaac/Hamlin","team2":"Truman/Jeb","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"9","team1":"Jews","team2":"Harrison/Ellis","team1Odds":"+186","team2Odds":"-300","week":1},{"id":"10","team1":"Tal/Hakan","team2":"Nate/Matthew","team1Odds":"-321","team2Odds":"+176","hidden":false,"week":1},{"id":"11","team1":"NarcChuckBerk","team2":"Jaisal/Nico","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"12","team1":"Ryan/Domingo","team2":"Kishan/Leo","team1Odds":"+100","team2Odds":"-165","hidden":false,"week":1},{"id":"13","team1":"Zach/David","team2":"Dominic/Pratham","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"14","team1":"BMa/Bola","team2":"Titty/Saahil","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"15","team1":"Max/Stadt","team2":"Trussler/Gomez","team1Odds":"-248","team2Odds":"+142","week":1},{"id":"16","team1":"Pashby/Cox","team2":"Lanier/Stein","team1Odds":"","team2Odds":"","hidden":true,"week":1},{"id":"17","team1":"Hartfelder / Kamenetz A","team2":"Roth / Fardon","team1Odds":"-225","team2Odds":"+145","week":2,"hidden":false},{"id":"18","team1":"Prabhu / Levitt","team2":"Hofmann / Kotain","team1Odds":"-230","team2Odds":"+140","week":2,"hidden":false},{"id":"19","team1":"Meretsky / Arizpe","team2":"Truman / Scipio Del Campo","team1Odds":"-370","team2Odds":"+205","week":2,"hidden":false},{"id":"20","team1":"Berkowitz / Lambert","team2":"Malhotra / Weller","team1Odds":"-225","team2Odds":"+125","week":2,"hidden":false},{"id":"21","team1":"Garon / Rosenstadt","team2":"Pashby / Cox","team1Odds":"-250","team2Odds":"+160","week":2,"hidden":false},{"id":"22","team1":"Trussler / Gomez","team2":"Pashby / Cox","team1Odds":"+100","team2Odds":"-145","week":3,"hidden":true},{"id":"23","team1":"Hoag / Zukerman","team2":"Okada / Boccuzzi","team1Odds":"-700","team2Odds":"+350","week":3,"hidden":true},{"id":"24","team1":"Hoag / Zukerman","team2":"Hartfelder / Kamenetz A","team1Odds":"-650","team2Odds":"+325","week":3,"hidden":false},{"id":"25","team1":"Okada / Boccuzzi ","team2":"+160","team1Odds":"+160","team2Odds":"-250","week":3,"hidden":true},{"id":"26","team1":"Kruger / Hamlin","team2":"Meretsky / Arizpe","team1Odds":"-200","team2Odds":"+135","week":3,"hidden":false},{"id":"27","team1":"Okada / Boccuzzi","team2":"Roth / Fardon","team1Odds":"+135","team2Odds":"-200","week":3,"hidden":false},{"id":"28","team1":"Malhotra / Weller","team2":"Kalapatapu / Bers","team1Odds":"-130","team2Odds":"-130","week":3,"hidden":false},{"id":"29","team1":"Khabie / Necheles","team2":"Aizenberg / Mahmutogluu","team1Odds":"-195","team2Odds":"+130","week":3,"hidden":false},{"id":"30","team1":"Gayer / Kamenetz D","team2":"Merestsky / Arizpe","team1Odds":"-3000","team2Odds":"650","week":4,"hidden":false},{"id":"31","team1":"Hoag / Zukerman","team2":"Hartfelder / Kamenetz A","team1Odds":"-180","team2Odds":"115","week":4,"hidden":false},{"id":"32","team1":"Tateosian / Zoller","team2":"Hofmann / Kotain","team1Odds":"-325","team2Odds":"190","week":4,"hidden":false},{"id":"33","team1":"Pashby / Cox","team2":"Teitelbaum / Chunduri","team1Odds":"-250","team2Odds":"140","week":4,"hidden":false},{"id":"34","team1":"Prabhu / Levitt","team2":"Aizenberg / Mahmutogluu","team1Odds":"-650","team2Odds":"300","week":4,"hidden":false},{"id":"35","team1":"Kalapatapu / Bers","team2":"Stiefel / Sheward","team1Odds":"225","team2Odds":"-400","week":4,"hidden":false},{"id":"36","team1":"Laitinen / Lesinski","team2":"Berkowitz / Lambert","team1Odds":"-600","team2Odds":"300","week":4,"hidden":false},{"id":"37","team1":"Harkavy / Zuckerman","team2":"Trussler / Gomez","team1Odds":"-500","team2Odds":"250","week":4,"hidden":false},{"id":"38","team1":"Gayer / Kamenetz D","team2":"Hoag / Zukerman","team1Odds":"-600","team2Odds":"240","week":5,"hidden":false},{"id":"39","team1":"Pashby / Cox","team2":"Tateosian / Zoller","team1Odds":"-145","team2Odds":"-115","week":5,"hidden":true},{"id":"40","team1":"Prabhu / Levitt","team2":"Stiefel / Sheward","team1Odds":"-130","team2Odds":"-130","week":5,"hidden":true}]', null, false),
  ('__SYSTEM_FUTURES__', 'SYSTEM_CONFIG', '[{"id":"1","team":"Gayer / Kamenetz D","odds":-165},{"id":"2","team":"Tateosian / Zoller","odds":125},{"id":"3","team":"Laitinen / Lesinski","odds":165},{"id":"4","team":"Harkavy / Zuckerman","odds":190},{"id":"8","team":"Prabhu / Levitt","odds":300},{"id":"6","team":"Hoag / Zukerman","odds":325},{"id":"11","team":"Kruger / Hamlin","odds":375},{"id":"7","team":"Berkowitz / Lambert","odds":400},{"id":"13","team":"Hofmann / Kotain","odds":400},{"id":"12","team":"Stiefel / Sheward","odds":400},{"id":"9","team":"Teitelbaum / Chunduri","odds":425},{"id":"10","team":"Khabie / Necheles","odds":450},{"id":"15","team":"Trussler / Gomez","odds":500},{"id":"14","team":"Pashby / Cox","odds":550},{"id":"29","team":"Malhotra / Weller","odds":700},{"id":"18","team":"Hartfelter / Kamenetz","odds":700},{"id":"28","team":"Kalapatapu / Bers","odds":750},{"id":"16","team":"Merestsky / Arizpe","odds":800},{"id":"5","team":"Garon / Rosenstadt","odds":1000},{"id":"19","team":"Aizenberg / Mahmutogluu","odds":1000},{"id":"22","team":"Truman / Scipio Del Campo","odds":1000},{"id":"17","team":"Londono / Harrison","odds":1000},{"id":"23","team":"Okada / Boccuzzi","odds":10000},{"id":"26","team":"Hartig / Jeng","odds":10000},{"id":"30","team":"Ma / Eros","odds":10000},{"id":"20","team":"Roth / Fardon","odds":10000},{"id":"25","team":"Bryner / Pramer","odds":10000},{"id":"27","team":"Lanier / Stein","odds":10000},{"id":"21","team":"Toulouse / Contreras","odds":10000},{"id":"24","team":"Berman / Smith","odds":10000},{"id":"32","team":"Bazer / Klineman","odds":10000},{"id":"31","team":"Rosenstock / Benarroch","odds":10000}]', null, false),
  ('__SYSTEM_WEEK_3_ID', 'SYSTEM_CONFIG', '[{"id":"1","team1":"Somolly Zukerman","team2":"Jart/Ape","score1":2,"score2":1,"status":"final"},{"id":"2","team1":"Austin/Fran","team2":"Roth/Fardon","score1":2,"score2":1,"status":"final"},{"id":"3","team1":"Saif/Stevo","team2":"Adi/Bena","score1":2,"score2":0,"status":"final"},{"id":"4","team1":"Londono/Devan","team2":"Niklas/Rohin","score1":0,"score2":2,"status":"final"},{"id":"5","team1":"Bl''cracka","team2":"Beckett/Sean","score1":2,"score2":0,"status":"final"},{"id":"6","team1":"Saul/Klineman","team2":"Stiefel/Sheward","score1":0,"score2":2,"status":"final"},{"id":"7","team1":"Will/Lesinski","team2":"Truman/Jeb","score1":2,"score2":0,"status":"final"},{"id":"8","team1":"Isaac/Hamlin","team2":"Meretsky/Arizpe","score1":0,"score2":2,"status":"final"},{"id":"9","team1":"Jews","team2":"Tal/Hakan","score1":1,"score2":2,"status":"final"},{"id":"10","team1":"Harrison/Ellis","team2":"Nate/Matthew","score1":2,"score2":0,"status":"final"},{"id":"11","team1":"NarcChuckBerk","team2":"Ryan/Domingo","score1":2,"score2":0,"status":"final"},{"id":"12","team1":"Kishan/Leo","team2":"Jaisal/Nico","score1":1,"score2":2,"status":"final","time":"8pm Friday","location":"1010 Foster"},{"id":"13","team1":"Zach/David","team2":"BMa/Bola","score1":2,"score2":0,"status":"final"},{"id":"14","team1":"Titty/Saahil","team2":"Dominic/Pratham","score1":2,"score2":0,"status":"final"},{"id":"15","team1":"Max/Stadt","team2":"Lanier/Stein","score1":2,"score2":0,"status":"final"},{"id":"16","team1":"Trussler/Gomez","team2":"Pashby/Cox","score1":0,"score2":2,"status":"final"}]', null, false),
  ('__SYSTEM_STANDINGS_ORDER__', 'SYSTEM_CONFIG', '{"Group F":["f3","f1","f4","f2"],"Group D":["d1","d3","d2","d4"],"Group A":["a1","a2","a4","a3"],"Group E":["e2","e4","e1","e3"],"Group C":["c1","c4","c3","c2"],"Group G":["g1","g2","g3","g4"],"Group H":["h4","h2","h1","h3"],"Group B":["b1","b4","b2","b3"]}', null, false),
  ('__SYSTEM_STANDINGS_DATA__', 'SYSTEM_CONFIG', '[{"name":"Group A","teams":[{"id":"a1","name":"Somolly Zukerman","wins":"6","losses":"1","seriesScore":"3-0"},{"id":"a2","name":"BK/Ape","wins":"5","losses":"2","seriesScore":"2-1"},{"id":"a3","name":"Roth/Fardon","wins":"1","losses":"6","seriesScore":"0-3"},{"id":"a4","name":"Austin/Fran","wins":"2","losses":"5","seriesScore":"1-2"}]},{"name":"Group B","teams":[{"id":"b1","name":"Saif/Stevo","wins":"6","losses":"0","seriesScore":"3-0"},{"id":"b2","name":"Adi/Bena","wins":"2","losses":"4","seriesScore":"1-2"},{"id":"b3","name":"Londono/Devan","wins":"0","losses":"6","seriesScore":"0-3"},{"id":"b4","name":"Niklas/Rohin","wins":"4","losses":"2","seriesScore":"2-1"}]},{"name":"Group C","teams":[{"id":"c1","name":"Bl''cracka","wins":"6","losses":"1","seriesScore":"3-0"},{"id":"c2","name":"Saul/Klineman","wins":"0","losses":"6","seriesScore":"0-3"},{"id":"c3","name":"Beckett/Sean","wins":"2","losses":"4","seriesScore":"1-2"},{"id":"c4","name":"Stiefel/Sheward","wins":"5","losses":"2","seriesScore":"2-1"}]},{"name":"Group D","teams":[{"id":"d1","name":"Will/Lesinski","wins":"6","losses":"0","seriesScore":"3-0"},{"id":"d2","name":"Isaac/Hamlin","wins":"2","losses":"4","seriesScore":"1-2"},{"id":"d3","name":"Meretsky/Arizpe","wins":"3","losses":"4","seriesScore":"1-2"},{"id":"d4","name":"Truman/Jeb","wins":"2","losses":"5","seriesScore":"1-2"}]},{"name":"Group E","teams":[{"id":"e1","name":"Jews","wins":"4","losses":"4","seriesScore":"1-2"},{"id":"e2","name":"Harrison/Ellis","wins":"6","losses":"1","seriesScore":"3-0"},{"id":"e3","name":"Black Bizzle/Matthew","wins":"0","losses":"6","seriesScore":"0-3"},{"id":"e4","name":"Tal/Hakan","wins":"4","losses":"3","seriesScore":"2-1"}]},{"name":"Group F","teams":[{"id":"f1","name":"NarcChuckBerk: The Charlie Kirkowitz Experience - Sponsored by The Phone","wins":"4","losses":"3","seriesScore":"2-1"},{"id":"f2","name":"Ryan/Domingo","wins":"0","losses":"6","seriesScore":"0-3"},{"id":"f3","name":"Jaisal/Nico","wins":"6","losses":"1","seriesScore":"3-0"},{"id":"f4","name":"Kishan/Leo","wins":"4","losses":"4","seriesScore":"1-2"}]},{"name":"Group G","teams":[{"id":"g1","name":"Zach/David","wins":"6","losses":"0","seriesScore":"3-0"},{"id":"g2","name":"Titty/Saahil","wins":"4","losses":"2","seriesScore":"2-1"},{"id":"g3","name":"BMa/Bola","wins":"2","losses":"4","seriesScore":"1-2"},{"id":"g4","name":"Dominic/Pratham","wins":"0","losses":"6","seriesScore":"0-3"}]},{"name":"Group H","teams":[{"id":"h1","name":"Max/Stadt","wins":"2","losses":"4","seriesScore":"1-2"},{"id":"h2","name":"Trussler/Gomez","wins":"4","losses":"2","seriesScore":"2-1"},{"id":"h3","name":"Lanier/Stein","wins":"0","losses":"6","seriesScore":"0-3"},{"id":"h4","name":"Pashby/Cox","wins":"6","losses":"0","seriesScore":"3-0"}]}]', null, false),
  ('__SYSTEM_WEEK_1_ID', 'SYSTEM_CONFIG', '[{"id":"1","team1":"Somolly Zukerman","team2":"Roth/Fardon","score1":2,"score2":0,"status":"final"},{"id":"2","team1":"Hart/Ape","team2":"Austin/Fran","score1":2,"score2":0,"status":"final"},{"id":"3","team1":"Saif/Stevo","team2":"Londono/Devan","score1":2,"score2":0,"status":"final","time":"7:45pm Monday","location":"Mega"},{"id":"4","team1":"Adi/Bena","team2":"Niklas/Rohin","score1":0,"score2":2,"status":"final"},{"id":"5","team1":"Bl''cracka","team2":"Stiefel/Sheward","score1":2,"score2":1,"status":"final","time":"5:15pm Friday","location":"Mega"},{"id":"6","team1":"Saul/Klineman","team2":"Beckett/Sean","score1":0,"score2":2,"status":"final"},{"id":"7","team1":"Will/Lesinski","team2":"Meretsky/Arizpe","score1":2,"score2":0,"status":"final"},{"id":"8","team1":"Isaac/Hamlin","team2":"Truman/Jeb","score1":2,"score2":0,"status":"final","time":"9:30 Monday","location":"1010 Foster "},{"id":"9","team1":"Jews","team2":"Harrison/Ellis","score1":1,"score2":2,"status":"final","time":"4:00pm Sunday (post-Goobers)","location":"Mega"},{"id":"10","team1":"Tal/Hakan","team2":"Nate/Matthew","score1":2,"score2":0,"status":"final"},{"id":"11","team1":"NarcChuckBerk","team2":"Jaisal/Nico","score1":0,"score2":2,"status":"final","time":"8:15pm (Grand Opener)","location":"Zouse"},{"id":"12","team1":"Ryan/Domingo","team2":"Kishan/Leo","score1":0,"score2":2,"status":"final"},{"id":"13","team1":"Zach/David","team2":"Dominic/Pratham","score1":2,"score2":0,"status":"final","time":"8:00pm Monday","location":"Mega"},{"id":"14","team1":"BMa/Bola","team2":"Titty/Saahil","score1":0,"score2":2,"status":"final"},{"id":"15","team1":"Max/Stadt","team2":"Trussler/Gomez","score1":0,"score2":2,"status":"final","time":"8:15 Sunday","location":"1010 Foster"},{"id":"16","team1":"Pashby/Cox","team2":"Lanier/Stein","score1":2,"score2":0,"status":"final","time":"FORFEIT","location":"Bad vibes"}]', null, false),
  ('__SYSTEM_THIS_WEEK__', 'SYSTEM_CONFIG', '[{"id":"1","team1":"Somolly Zukerman","team2":"Roth/Fardon","score1":2,"score2":0,"status":"final"},{"id":"2","team1":"Hart/Ape","team2":"Austin/Fran","score1":0,"score2":0,"status":"upcoming"},{"id":"3","team1":"Saif/Stevo","team2":"Londono/Devan","score1":2,"score2":0,"status":"final","time":"7:45pm Monday","location":"Mega"},{"id":"4","team1":"Adi/Bena","team2":"Niklas/Rohin","score1":0,"score2":2,"status":"final"},{"id":"5","team1":"Bl''cracka","team2":"Stiefel/Sheward","score1":2,"score2":1,"status":"final","time":"5:15pm Friday","location":"Mega"},{"id":"6","team1":"Saul/Klineman","team2":"Beckett/Sean","score1":0,"score2":0,"status":"upcoming"},{"id":"7","team1":"Will/Lesinski","team2":"Meretsky/Arizpe","score1":2,"score2":0,"status":"final"},{"id":"8","team1":"Isaac/Hamlin","team2":"Truman/Jeb","score1":2,"score2":0,"status":"final","time":"9:30 Monday","location":"1010 Foster "},{"id":"9","team1":"Jews","team2":"Harrison/Ellis","score1":1,"score2":2,"status":"final","time":"4:00pm Sunday (post-Goobers)","location":"Mega"},{"id":"10","team1":"Tal/Hakan","team2":"Nate/Matthew","score1":2,"score2":0,"status":"final"},{"id":"11","team1":"NarcChuckBerk","team2":"Jaisal/Nico","score1":0,"score2":2,"status":"final","time":"8:15pm (Grand Opener)","location":"Zouse"},{"id":"12","team1":"Ryan/Domingo","team2":"Kishan/Leo","score1":0,"score2":2,"status":"final"},{"id":"13","team1":"Zach/David","team2":"Dominic/Pratham","score1":2,"score2":0,"status":"final","time":"8:00pm Monday","location":"Mega"},{"id":"14","team1":"BMa/Bola","team2":"Titty/Saahil","score1":0,"score2":2,"status":"final"},{"id":"15","team1":"Max/Stadt","team2":"Trussler/Gomez","score1":0,"score2":2,"status":"final","time":"8:15 Sunday","location":"1010 Foster"},{"id":"16","team1":"Pashby/Cox","team2":"Lanier/Stein","score1":2,"score2":0,"status":"final","time":"FORFEIT","location":"Bad vibes"}]', null, false),
  ('__SYSTEM_WEEK_2_ID', 'SYSTEM_CONFIG', '[{"id":"1","team1":"Somolly Zukerman","team2":"Austin/Fran","score1":2,"score2":0,"status":"final"},{"id":"2","team1":"Hart/Ape","team2":"Roth/Fardon","score1":2,"score2":0,"status":"final","time":"Monday 8pm","location":"1010 Foster "},{"id":"3","team1":"Saif/Stevo","team2":"Niklas/Rohin","score1":2,"score2":0,"status":"final"},{"id":"4","team1":"Adi/Bena","team2":"Londono/Devan","score1":2,"score2":0,"status":"final","time":"Tuesday "},{"id":"5","team1":"Bl''cracka","team2":"Saul/Klineman","score1":2,"score2":0,"status":"final","time":"Monday 10:30pm ","location":"Mega "},{"id":"6","team1":"Stiefel/Sheward","team2":"Beckett/Sean","score1":2,"score2":0,"status":"final"},{"id":"7","team1":"Will/Lesinski","team2":"Isaac/Hamlin","score1":2,"score2":0,"status":"final"},{"id":"8","team1":"Meretsky/Arizpe","team2":"Truman/Jeb","score1":1,"score2":2,"status":"final"},{"id":"9","team1":"Jews","team2":"Nate/Matthew","score1":2,"score2":0,"status":"final"},{"id":"10","team1":"Harrison/Ellis","team2":"Tal/Hakan","score1":2,"score2":0,"status":"final","time":"Friday Post Chabad","location":"Duplex"},{"id":"11","team1":"NarcChuckBerk","team2":"Kishan/Leo","score1":2,"score2":1,"status":"final"},{"id":"12","team1":"Ryan/Domingo","team2":"Jaisal/Nico","score1":0,"score2":2,"status":"final"},{"id":"13","team1":"Zach/David","team2":"Titty/Saahil","score1":2,"score2":0,"status":"final"},{"id":"14","team1":"BMa/Bola","team2":"Dominic/Pratham","score1":2,"score2":0,"status":"final"},{"id":"15","team1":"Max/Stadt","team2":"Pashby/Cox","score1":0,"score2":2,"status":"final"},{"id":"16","team1":"Trussler/Gomez","team2":"Lanier/Stein","score1":2,"score2":0,"status":"final"}]', null, false)
on conflict (id) do update set title = excluded.title, description = excluded.description, odds = excluded.odds, active = excluded.active;

-- leyj_entries: 1 rows
insert into public.leyj_entries (id, week, winner_name, description, entry_date) values
  ('l1', 1, 'Ereftu', 'The cubed root of erefeight himself. Apparently we''re a four-year fraternity these days. Or should I say, an ereftu-squared year fraternity', '2026-01-12')
on conflict (id) do update set week = excluded.week, winner_name = excluded.winner_name, description = excluded.description, entry_date = excluded.entry_date;

-- bracket_matchups: 15 rows
insert into public.bracket_matchups (id, round, position, seed1, seed2, team1_name, team2_name, score1, score2) values
  ('br-r1-5', 1, 5, 7, 10, 'DEI', 'Stiefel/Sheward', 0, 2),
  ('br-r1-6', 1, 6, 6, 11, 'Harrison/Ellis', 'Kevin Warsh', 2, 1),
  ('br-r1-1', 1, 1, 8, 9, 'Somolly Zuk', 'Yak Attack', 2, 0),
  ('br-r1-4', 1, 4, 2, 15, 'Tryhards', 'Irrelevant', 2, 1),
  ('br-r1-3', 1, 3, 4, 13, 'Cock', 'Titty', 2, 0),
  ('br-r1-0', 1, 0, 1, 16, 'Zach/David', 'Arizpeepeepoo', 2, 0),
  ('br-r2-3', 2, 3, null, null, 'Harrison/Ellis', 'Narc & GA', 2, 1),
  ('br-r2-1', 2, 1, null, null, 'The Don', 'Cock', 2, 1),
  ('br-r2-2', 2, 2, null, null, 'Tryhards', 'Stiefel/Sheward', 2, 1),
  ('br-r2-0', 2, 0, null, null, 'Zach/David', 'Somolly Zuk', 2, 0),
  ('br-r3-1', 3, 1, null, null, 'Saif/Stevo', 'Harrison/Ellis', 2, 0),
  ('br-r3-0', 3, 0, null, null, 'Zach/David', 'The Don', 2, 0),
  ('br-r4-0', 4, 0, null, null, 'Zach/David', 'Saif/Stevo', 1, 2),
  ('br-r1-2', 1, 2, 5, 12, 'The Don', 'Nik/Rohin', 2, 1),
  ('br-r1-7', 1, 7, 3, 14, 'Goyslop', 'Narc & GA', 0, 2)
on conflict (id) do update set round = excluded.round, position = excluded.position, seed1 = excluded.seed1, seed2 = excluded.seed2, team1_name = excluded.team1_name, team2_name = excluded.team2_name, score1 = excluded.score1, score2 = excluded.score2;

-- week_archive: 0 rows
