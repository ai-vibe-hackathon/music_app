--
-- PostgreSQL database dump
--

\restrict M215NXUhjfRylBLxUokUhu9kxvfmK78fbZNqsx07lYbMK3wOS8eztZDeiBpgvXc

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
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: coin_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coin_transactions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    transaction_type character varying(20) NOT NULL,
    amount integer NOT NULL,
    source character varying(50) NOT NULL,
    description text,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT coin_transactions_amount_check CHECK ((amount > 0)),
    CONSTRAINT coin_transactions_transaction_type_check CHECK (((transaction_type)::text = ANY ((ARRAY['EARN'::character varying, 'SPEND'::character varying])::text[])))
);


--
-- Name: user_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_stats (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    total_games_played integer DEFAULT 0 NOT NULL,
    total_play_time_minutes integer DEFAULT 0 NOT NULL,
    rhythm_game_high_score integer DEFAULT 0,
    rhythm_game_plays integer DEFAULT 0,
    dino_game_high_score integer DEFAULT 0,
    dino_game_plays integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT user_stats_total_games_played_check CHECK ((total_games_played >= 0)),
    CONSTRAINT user_stats_total_play_time_minutes_check CHECK ((total_play_time_minutes >= 0))
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    username character varying(20) NOT NULL,
    email character varying(255),
    password_hash character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    last_login_at timestamp with time zone,
    profile_subtitle character varying(100) DEFAULT 'Music Rhythm Master'::character varying,
    CONSTRAINT username_length CHECK (((char_length((username)::text) >= 1) AND (char_length((username)::text) <= 20)))
);


--
-- Name: dino_game_leaderboard; Type: MATERIALIZED VIEW; Schema: public; Owner: -
--

CREATE MATERIALIZED VIEW public.dino_game_leaderboard AS
 SELECT u.id AS user_id,
    u.username,
    us.dino_game_high_score AS high_score,
    us.dino_game_plays AS total_plays,
    rank() OVER (ORDER BY us.dino_game_high_score DESC) AS rank
   FROM (public.users u
     JOIN public.user_stats us ON ((us.user_id = u.id)))
  WHERE (us.dino_game_high_score > 0)
  ORDER BY us.dino_game_high_score DESC
 LIMIT 100
  WITH NO DATA;


--
-- Name: game_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.game_sessions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    game_type character varying(50) NOT NULL,
    song_title character varying(255),
    song_artist character varying(255),
    score integer DEFAULT 0 NOT NULL,
    duration_seconds integer,
    coins_earned integer DEFAULT 0,
    completed boolean DEFAULT false,
    metadata jsonb,
    started_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    ended_at timestamp with time zone,
    CONSTRAINT game_sessions_game_type_check CHECK (((game_type)::text = ANY ((ARRAY['RHYTHM_GAME'::character varying, 'DINO_GAME'::character varying])::text[])))
);


--
-- Name: playlists; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.playlists (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    external_id character varying(100) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    genre character varying(100),
    song_count integer DEFAULT 0,
    cover_emoji character varying(10),
    is_featured boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: rhythm_game_leaderboard; Type: MATERIALIZED VIEW; Schema: public; Owner: -
--

CREATE MATERIALIZED VIEW public.rhythm_game_leaderboard AS
 SELECT u.id AS user_id,
    u.username,
    us.rhythm_game_high_score AS high_score,
    us.rhythm_game_plays AS total_plays,
    rank() OVER (ORDER BY us.rhythm_game_high_score DESC) AS rank
   FROM (public.users u
     JOIN public.user_stats us ON ((us.user_id = u.id)))
  WHERE (us.rhythm_game_high_score > 0)
  ORDER BY us.rhythm_game_high_score DESC
 LIMIT 100
  WITH NO DATA;


--
-- Name: user_coins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_coins (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    current_balance integer DEFAULT 0 NOT NULL,
    total_earned integer DEFAULT 0 NOT NULL,
    total_spent integer DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT user_coins_current_balance_check CHECK ((current_balance >= 0)),
    CONSTRAINT user_coins_total_earned_check CHECK ((total_earned >= 0)),
    CONSTRAINT user_coins_total_spent_check CHECK ((total_spent >= 0))
);


--
-- Name: user_favorite_playlists; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_favorite_playlists (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    playlist_id uuid NOT NULL,
    favorited_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: user_genres; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_genres (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    genre character varying(100) NOT NULL,
    preference_score integer DEFAULT 1,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: user_playlist_listens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_playlist_listens (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    playlist_id uuid NOT NULL,
    listen_count integer DEFAULT 1 NOT NULL,
    last_listened_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: user_profile_summary; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.user_profile_summary AS
 SELECT u.id,
    u.username,
    u.email,
    u.profile_subtitle,
    u.created_at,
    u.last_login_at,
    uc.current_balance AS coins,
    uc.total_earned AS total_coins_earned,
    uc.total_spent AS total_coins_spent,
    us.total_games_played,
    us.total_play_time_minutes,
    us.rhythm_game_high_score,
    us.dino_game_high_score,
    ( SELECT json_agg(json_build_object('genre', genres.genre, 'score', genres.preference_score)) AS json_agg
           FROM ( SELECT ug.genre,
                    ug.preference_score
                   FROM public.user_genres ug
                  WHERE (ug.user_id = u.id)
                  ORDER BY ug.preference_score DESC
                 LIMIT 5) genres) AS favorite_genres,
    ( SELECT json_agg(json_build_object('id', p.external_id, 'title', p.title, 'description', p.description)) AS json_agg
           FROM ( SELECT p_1.external_id,
                    p_1.title,
                    p_1.description
                   FROM (public.user_favorite_playlists ufp
                     JOIN public.playlists p_1 ON ((p_1.id = ufp.playlist_id)))
                  WHERE (ufp.user_id = u.id)
                  ORDER BY ufp.favorited_at DESC) p) AS favorite_playlists,
    ( SELECT json_build_object('title', p.title, 'listen_count', upl.listen_count) AS json_build_object
           FROM (public.user_playlist_listens upl
             JOIN public.playlists p ON ((p.id = upl.playlist_id)))
          WHERE (upl.user_id = u.id)
          ORDER BY upl.listen_count DESC
         LIMIT 1) AS most_listened_playlist
   FROM ((public.users u
     LEFT JOIN public.user_coins uc ON ((uc.user_id = u.id)))
     LEFT JOIN public.user_stats us ON ((us.user_id = u.id)));


--
-- Name: coin_transactions coin_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT coin_transactions_pkey PRIMARY KEY (id);


--
-- Name: game_sessions game_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_sessions
    ADD CONSTRAINT game_sessions_pkey PRIMARY KEY (id);


--
-- Name: playlists playlists_external_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.playlists
    ADD CONSTRAINT playlists_external_id_key UNIQUE (external_id);


--
-- Name: playlists playlists_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.playlists
    ADD CONSTRAINT playlists_pkey PRIMARY KEY (id);


--
-- Name: user_coins user_coins_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_coins
    ADD CONSTRAINT user_coins_pkey PRIMARY KEY (id);


--
-- Name: user_coins user_coins_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_coins
    ADD CONSTRAINT user_coins_user_id_key UNIQUE (user_id);


--
-- Name: user_favorite_playlists user_favorite_playlists_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_favorite_playlists
    ADD CONSTRAINT user_favorite_playlists_pkey PRIMARY KEY (id);


--
-- Name: user_favorite_playlists user_favorite_playlists_user_id_playlist_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_favorite_playlists
    ADD CONSTRAINT user_favorite_playlists_user_id_playlist_id_key UNIQUE (user_id, playlist_id);


--
-- Name: user_genres user_genres_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_genres
    ADD CONSTRAINT user_genres_pkey PRIMARY KEY (id);


--
-- Name: user_genres user_genres_user_id_genre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_genres
    ADD CONSTRAINT user_genres_user_id_genre_key UNIQUE (user_id, genre);


--
-- Name: user_playlist_listens user_playlist_listens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_playlist_listens
    ADD CONSTRAINT user_playlist_listens_pkey PRIMARY KEY (id);


--
-- Name: user_playlist_listens user_playlist_listens_user_id_playlist_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_playlist_listens
    ADD CONSTRAINT user_playlist_listens_user_id_playlist_id_key UNIQUE (user_id, playlist_id);


--
-- Name: user_stats user_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_stats
    ADD CONSTRAINT user_stats_pkey PRIMARY KEY (id);


--
-- Name: user_stats user_stats_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_stats
    ADD CONSTRAINT user_stats_user_id_key UNIQUE (user_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: idx_coin_transactions_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_coin_transactions_created_at ON public.coin_transactions USING btree (created_at DESC);


--
-- Name: idx_coin_transactions_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_coin_transactions_user_id ON public.coin_transactions USING btree (user_id);


--
-- Name: idx_dino_leaderboard_rank; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_dino_leaderboard_rank ON public.dino_game_leaderboard USING btree (rank);


--
-- Name: idx_game_sessions_game_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_sessions_game_type ON public.game_sessions USING btree (game_type);


--
-- Name: idx_game_sessions_started_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_sessions_started_at ON public.game_sessions USING btree (started_at DESC);


--
-- Name: idx_game_sessions_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_game_sessions_user_id ON public.game_sessions USING btree (user_id);


--
-- Name: idx_playlist_listens_count; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_playlist_listens_count ON public.user_playlist_listens USING btree (listen_count DESC);


--
-- Name: idx_playlist_listens_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_playlist_listens_user_id ON public.user_playlist_listens USING btree (user_id);


--
-- Name: idx_playlists_featured; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_playlists_featured ON public.playlists USING btree (is_featured) WHERE (is_featured = true);


--
-- Name: idx_rhythm_leaderboard_rank; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_rhythm_leaderboard_rank ON public.rhythm_game_leaderboard USING btree (rank);


--
-- Name: idx_user_favorites_playlist_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_favorites_playlist_id ON public.user_favorite_playlists USING btree (playlist_id);


--
-- Name: idx_user_favorites_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_favorites_user_id ON public.user_favorite_playlists USING btree (user_id);


--
-- Name: idx_user_genres_score; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_genres_score ON public.user_genres USING btree (preference_score DESC);


--
-- Name: idx_user_genres_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_user_genres_user_id ON public.user_genres USING btree (user_id);


--
-- Name: playlists update_playlists_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_playlists_updated_at BEFORE UPDATE ON public.playlists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: user_coins update_user_coins_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_user_coins_updated_at BEFORE UPDATE ON public.user_coins FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: user_genres update_user_genres_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_user_genres_updated_at BEFORE UPDATE ON public.user_genres FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: user_stats update_user_stats_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_user_stats_updated_at BEFORE UPDATE ON public.user_stats FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: users update_users_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: coin_transactions coin_transactions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coin_transactions
    ADD CONSTRAINT coin_transactions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: game_sessions game_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.game_sessions
    ADD CONSTRAINT game_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_coins user_coins_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_coins
    ADD CONSTRAINT user_coins_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_favorite_playlists user_favorite_playlists_playlist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_favorite_playlists
    ADD CONSTRAINT user_favorite_playlists_playlist_id_fkey FOREIGN KEY (playlist_id) REFERENCES public.playlists(id) ON DELETE CASCADE;


--
-- Name: user_favorite_playlists user_favorite_playlists_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_favorite_playlists
    ADD CONSTRAINT user_favorite_playlists_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_genres user_genres_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_genres
    ADD CONSTRAINT user_genres_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_playlist_listens user_playlist_listens_playlist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_playlist_listens
    ADD CONSTRAINT user_playlist_listens_playlist_id_fkey FOREIGN KEY (playlist_id) REFERENCES public.playlists(id) ON DELETE CASCADE;


--
-- Name: user_playlist_listens user_playlist_listens_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_playlist_listens
    ADD CONSTRAINT user_playlist_listens_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: user_stats user_stats_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_stats
    ADD CONSTRAINT user_stats_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict M215NXUhjfRylBLxUokUhu9kxvfmK78fbZNqsx07lYbMK3wOS8eztZDeiBpgvXc

