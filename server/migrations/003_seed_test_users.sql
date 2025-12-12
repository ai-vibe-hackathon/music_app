--
-- PostgreSQL database dump
--

\restrict Cfa5lkdVhFcUDuCuhqbOQrBmKijo7tP0CdzvbgbhvsqI1JXXgoq2OY14JkXn8lI

-- Dumped from database version 15.15 (Homebrew)
-- Dumped by pg_dump version 15.15 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: opheleon_user
--

INSERT INTO public.users VALUES ('550e8400-e29b-41d4-a716-446655440001', 'RhythmMaster', 'rhythmmaster@test.com', NULL, '2025-12-12 15:50:47.983448+08', '2025-12-12 15:50:47.983448+08', NULL, 'Music Rhythm Master');
INSERT INTO public.users VALUES ('550e8400-e29b-41d4-a716-446655440007', 'ProGamer2025', 'progamer@test.com', NULL, '2025-12-12 15:50:47.983448+08', '2025-12-12 15:50:47.983448+08', NULL, 'Music Rhythm Master');
INSERT INTO public.users VALUES ('550e8400-e29b-41d4-a716-446655440010', 'LegendaryUser', 'legendary@test.com', NULL, '2025-12-12 15:50:47.983448+08', '2025-12-12 15:50:47.983448+08', NULL, 'Music Rhythm Master');


--
-- Data for Name: user_coins; Type: TABLE DATA; Schema: public; Owner: opheleon_user
--

INSERT INTO public.user_coins VALUES ('3e2cce1a-8b60-425b-bf10-2cb7fb66f819', '550e8400-e29b-41d4-a716-446655440001', 12500, 25000, 12500, '2025-12-12 15:53:10.289605+08', '2025-12-12 15:53:10.289605+08');
INSERT INTO public.user_coins VALUES ('cbb6a3bd-ce52-4a47-bc4d-0ee7d49d9a22', '550e8400-e29b-41d4-a716-446655440007', 28000, 50000, 22000, '2025-12-12 15:53:10.289605+08', '2025-12-12 15:53:10.289605+08');
INSERT INTO public.user_coins VALUES ('597e96a9-411c-4f71-9560-9f0de0929e06', '550e8400-e29b-41d4-a716-446655440010', 45000, 100000, 55000, '2025-12-12 15:53:10.289605+08', '2025-12-12 15:53:10.289605+08');


--
-- Data for Name: user_stats; Type: TABLE DATA; Schema: public; Owner: opheleon_user
--

INSERT INTO public.user_stats VALUES ('e611ecfe-1af1-4a30-8d86-280332986429', '550e8400-e29b-41d4-a716-446655440001', 125, 300, 98750, 80, 5420, 45, '2025-12-12 15:53:39.800013+08', '2025-12-12 15:53:39.800013+08');
INSERT INTO public.user_stats VALUES ('3b31947c-cd1e-44bc-9458-d7cb3167b413', '550e8400-e29b-41d4-a716-446655440007', 450, 1080, 125000, 300, 8900, 150, '2025-12-12 15:53:39.800013+08', '2025-12-12 15:53:39.800013+08');
INSERT INTO public.user_stats VALUES ('a2d2846b-4e01-436b-9633-202cfa4d7b11', '550e8400-e29b-41d4-a716-446655440010', 580, 1580, 145000, 400, 12000, 180, '2025-12-12 15:53:39.800013+08', '2025-12-12 15:53:39.800013+08');


--
-- PostgreSQL database dump complete
--

\unrestrict Cfa5lkdVhFcUDuCuhqbOQrBmKijo7tP0CdzvbgbhvsqI1JXXgoq2OY14JkXn8lI

