--
-- PostgreSQL database dump
--

\restrict slQolPMNIeh5oyzp2cgxbQPGSQHv2NvkdUVbmbo3JXvXxoENJogwlaLkwyX04Ik

-- Dumped from database version 15.14
-- Dumped by pg_dump version 15.14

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
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.alembic_version (version_num) VALUES ('add_birth_time_20251031');


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('f7925304-831d-4db6-a042-50f313a01d41', '010-9541-0103', '$2b$12$JfXINXqzp5/1CaXc2mMzOOU/WnVykFjASx48aleo5GixJwk/xjYEu', '천만에', '1992-11-05', 'MALE', 'CUSTOMER', '/uploads/profile_images/f7925304-831d-4db6-a042-50f313a01d41_dfa9bc7438f5432ebf410ef19f4991d7.jpg', true, 'PENDING', '2025-10-28 04:27:56.846849+00', '2025-10-31 08:24:49.050555+00', 'test1@gmail.com', '02:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('7a50af23-b683-436d-aabc-ddeb9c588a3a', '010-1234-5678', '$2b$12$MtNPHYCr2FJmE2MzKgS3K.0cVXguSy0eHwZbK6HyyJ5uMtvm4e28K', '테스트사용자', NULL, NULL, 'CUSTOMER', NULL, true, 'PENDING', '2025-10-27 08:45:16.420401+00', NULL, NULL, '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('89499a78-569e-426c-a8db-c7fed3fe262d', NULL, '$2b$12$1hwUqHGUFCfPt2QQPfIVR.AGxYP3nygrVDODVQqc/DwQWgLvITXg6', '테스트사용자4', NULL, NULL, 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 00:43:48.356606+00', NULL, 'test4@gmail.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('59dad9dd-b3fe-4c84-b4f9-4b8822779034', '010-4584-8475', '$2b$12$juIaxR20BiO.nBbj2.tj8.UrnAEQJO7EU03cqdLcU.k9rAq1fh6Ai', '천근추', '1995-10-27', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 04:43:38.216874+00', NULL, 'test7@gmail.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('07a5b603-953e-467b-aa25-0af398edb523', '010-4567-8465', '$2b$12$kMDg6LPl60Be4IyFZidULO4G7sE2aYZSnm.YdpbgxIkqTRGlZMRK6', '만근추', '1978-10-27', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 04:46:41.446916+00', NULL, 'test9@gmail.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('8f9e581b-9525-4706-b2d9-dcca39f89b66', '010-4568-4786', '$2b$12$yVaMATJpmsAq8jHhxs2j6ufIZ9ss38gM5OCPYjodByI1B/QAp1lWS', '만만추', '2008-10-27', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 04:56:52.089014+00', NULL, 'qwee@gmail.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('86c7913e-c9f0-48a2-a4eb-34b4d5342a5d', '010-3929-3829', '$2b$12$2Dp7eXTFGrnUwtTQ6Xl3v.N/v2jsnZsEnSWjaktCi9hOKzZLAqnhS', '천천후', NULL, NULL, 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 05:18:36.936891+00', NULL, 'test@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('a4b63d20-0bf8-419f-aef7-77d39565d724', '010-3929-3833', '$2b$12$w71buM.bA86WtH7Q1Qem7etTwIz.w7X4SEAxFxn77iiZjQm7fAzI6', '천천후', '2006-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 05:18:59.982766+00', NULL, 'test1113@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('39ce5d48-3bdb-410a-a6d5-deb86e311e92', '010-6765-3412', '$2b$12$EuL3TMAX5nts/J6hqHt1H.MTVMBvTOzgMZ.wuL0CGPkiEvD8/6T0a', '천천후', '2006-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 05:20:34.918127+00', NULL, 'test113@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('621f2235-a0a0-437c-a906-4f40ad07fc48', '010-6765-3333', '$2b$12$j1LU82.eP/0PxeCXqZXjlu4ER6F0EGD7z59R4DqOiHKiVtkcSGApa', '천천후', '2006-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-28 05:23:00.421212+00', NULL, 'test143@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '010-1000-1000', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '김고객', NULL, NULL, 'CUSTOMER', NULL, true, 'APPROVED', '2025-10-29 01:13:44.78172+00', NULL, 'customer1@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('f9e487c2-63ac-4c6b-910e-e04cd154e452', '010-2000-2000', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '이고객', NULL, NULL, 'CUSTOMER', NULL, true, 'APPROVED', '2025-10-29 01:13:44.78172+00', NULL, 'customer2@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('71c045d4-13ee-47d0-acb7-bdc712c47e58', '010-3000-3000', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '박고객', NULL, NULL, 'CUSTOMER', NULL, true, 'APPROVED', '2025-10-29 01:13:44.78172+00', NULL, 'customer3@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('4758decd-d94b-4170-9fe7-24be80462261', '010-4000-4000', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '최고객', NULL, NULL, 'CUSTOMER', NULL, true, 'APPROVED', '2025-10-29 01:13:44.78172+00', NULL, 'customer4@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('bdd47ff4-207c-409f-ab60-f2d41b0e67f2', '010-5000-5000', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '정고객', NULL, NULL, 'CUSTOMER', NULL, true, 'APPROVED', '2025-10-29 01:13:44.78172+00', NULL, 'customer5@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('e0737019-0104-4ef2-b1a4-be9ecf9bd20c', '010-3929-3929', '$2b$12$VvzAPHYNR1gl.TXHEfLMg.z4MppJhwbuFN.6cdzhFaN7cADJtt6ZG', '점점보', '2005-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-29 07:18:15.51095+00', NULL, 'te1@gmail.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('ab31ac45-f242-46c6-a0a1-059eeda147a3', '010-8456-1544', '$2b$12$kSrJrUP9NWbAe7OHC0DuNe2yzRmLkk.3LWw3KAjJu3Vl2iDy7LMza', '점버오', '2011-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-29 07:20:30.894891+00', NULL, 'ter1@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('1701b6dc-2f81-4c09-ac3a-8e250cdde79d', '010-8456-1543', '$2b$12$L1Woz1ZAnxXujzDVacnaAOzjSJvTlfa6TqZELVCRF7kqaBTP6kuaq', '점버오', '2011-10-28', 'MALE', 'CUSTOMER', NULL, true, 'PENDING', '2025-10-29 07:24:43.223647+00', NULL, 'ter2@naver.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('2c7f269d-efee-4e01-8fba-28bf84409aa6', '010-1111-1111', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4/LewdBPj4', '무당벌레', '1980-01-01', 'FEMALE', 'SHAMAN', 'http://localhost:8000/static/images/shamans/무당벌레.jpg', true, NULL, '2025-10-28 05:41:09.569888+00', NULL, 'mudang@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('93c9996b-8ef0-48f1-b617-0a5165fce194', '010-2222-2222', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4/LewdBPj4', '샤먼킹', '1985-05-15', 'MALE', 'SHAMAN', 'http://localhost:8000/static/images/shamans/샤먼킹.jpg', true, NULL, '2025-10-28 05:41:09.569888+00', NULL, 'shaman@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('d48fcc4b-0046-479e-bd3f-aea6f03ae60c', '010-3333-3333', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4/LewdBPj4', '천수보살', '1982-03-20', 'FEMALE', 'SHAMAN', 'http://localhost:8000/static/images/shamans/천수보살.jpg', true, NULL, '2025-10-28 05:41:09.569888+00', NULL, 'buddha@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', '010-7777-7777', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '천수보살', NULL, NULL, 'SHAMAN', 'http://localhost:8000/static/images/shamans/천수보살.jpg', true, 'APPROVED', '2025-10-29 01:12:23.225834+00', NULL, 'cheonsu@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('0e49220f-ac2e-4246-91eb-c149de0daa38', '010-8888-8888', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '신통무당', NULL, NULL, 'SHAMAN', 'http://localhost:8000/static/images/shamans/무당벌레.jpg', true, 'APPROVED', '2025-10-29 01:12:23.225834+00', NULL, 'sintong@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('08608561-7953-473f-b76a-47dfbfb2eca1', '010-9999-9999', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Qz8K2', '복덕방', NULL, NULL, 'SHAMAN', 'http://localhost:8000/static/images/shamans/샤먼킹.jpg', true, 'APPROVED', '2025-10-29 01:12:23.225834+00', NULL, 'bokduk@example.com', '09:30:00');
INSERT INTO public.users (id, phone_number, password_hash, name, birth_date, gender, user_type, profile_image_url, is_verified, verification_status, created_at, updated_at, email, birth_time) VALUES ('9562b241-fe2a-4132-ba37-b31b51462319', '010-8465-1684', '$2b$12$X04U2Sg1YRBgSa8.HYJzfeL9TqNRD90QgoNJYyvEXn1PSIatsSavW', '알타리무당', '2000-11-02', 'MALE', 'SHAMAN', NULL, false, 'PENDING', '2025-11-03 01:47:22.126987+00', NULL, 'mu@gmail.com', '09:50:00');


--
-- Data for Name: schedules; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.schedules (id, shaman_id, date, created_at, updated_at) VALUES ('56bc75b2-7ad3-4b25-acae-ea426b0dd7b2', '2c7f269d-efee-4e01-8fba-28bf84409aa6', '2025-10-20', '2025-10-29 01:15:23.207025+00', NULL);
INSERT INTO public.schedules (id, shaman_id, date, created_at, updated_at) VALUES ('c012cb9f-45cc-4d6b-8545-3e5850c50faa', '93c9996b-8ef0-48f1-b617-0a5165fce194', '2025-10-02', '2025-10-29 01:15:23.207025+00', NULL);
INSERT INTO public.schedules (id, shaman_id, date, created_at, updated_at) VALUES ('800a32dc-8bf9-4f1b-8275-4b70e028c3cc', 'd48fcc4b-0046-479e-bd3f-aea6f03ae60c', '2025-10-17', '2025-10-29 01:15:23.207025+00', NULL);
INSERT INTO public.schedules (id, shaman_id, date, created_at, updated_at) VALUES ('67d2d2ad-2b74-4093-94ba-0111a8fe8215', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', '2025-10-25', '2025-10-29 01:15:23.207025+00', NULL);
INSERT INTO public.schedules (id, shaman_id, date, created_at, updated_at) VALUES ('ed1a970f-89a6-478b-bd9b-45dfae51d3b1', '0e49220f-ac2e-4246-91eb-c149de0daa38', '2025-10-06', '2025-10-29 01:15:23.207025+00', NULL);


--
-- Data for Name: time_slots; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.time_slots (id, schedule_id, start_time, end_time, is_available, max_bookings, current_bookings, created_at) VALUES ('2de96426-7026-42a3-b5df-cd2eaf5b1efc', '56bc75b2-7ad3-4b25-acae-ea426b0dd7b2', '09:00:00', '09:30:00', false, NULL, NULL, '2025-10-29 01:15:23.207025+00');
INSERT INTO public.time_slots (id, schedule_id, start_time, end_time, is_available, max_bookings, current_bookings, created_at) VALUES ('e77330d5-fffe-4748-8567-5b44d0816b99', 'c012cb9f-45cc-4d6b-8545-3e5850c50faa', '09:00:00', '09:30:00', false, NULL, NULL, '2025-10-29 01:15:23.207025+00');
INSERT INTO public.time_slots (id, schedule_id, start_time, end_time, is_available, max_bookings, current_bookings, created_at) VALUES ('532dd341-85ec-4bd7-9bf7-ca3c0f72335e', '800a32dc-8bf9-4f1b-8275-4b70e028c3cc', '09:00:00', '09:30:00', false, NULL, NULL, '2025-10-29 01:15:23.207025+00');
INSERT INTO public.time_slots (id, schedule_id, start_time, end_time, is_available, max_bookings, current_bookings, created_at) VALUES ('c4344695-7c25-4e92-b668-7412d4672e62', '67d2d2ad-2b74-4093-94ba-0111a8fe8215', '09:00:00', '09:30:00', false, NULL, NULL, '2025-10-29 01:15:23.207025+00');
INSERT INTO public.time_slots (id, schedule_id, start_time, end_time, is_available, max_bookings, current_bookings, created_at) VALUES ('f484925f-10b9-40a8-8722-4286abd8b76f', 'ed1a970f-89a6-478b-bd9b-45dfae51d3b1', '09:00:00', '09:30:00', false, NULL, NULL, '2025-10-29 01:15:23.207025+00');


--
-- Data for Name: bookings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('b78b3b27-d8e4-4343-a629-94866c49f4ad', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2de96426-7026-42a3-b5df-cd2eaf5b1efc', '2025-10-23', '09:00:00', '09:30:00', 'CALL', 'COMPLETED', NULL, 13209, '2025-10-04 00:02:09.131286+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('7876281c-19e7-4eb5-b714-e67464ca5e4d', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', 'e77330d5-fffe-4748-8567-5b44d0816b99', '2025-10-29', '09:00:00', '09:30:00', 'CALL', 'COMPLETED', NULL, 14706, '2025-10-25 07:22:05.34328+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('f7424d28-4d2d-4726-8469-c1d0c60305e6', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '532dd341-85ec-4bd7-9bf7-ca3c0f72335e', '2025-10-15', '09:00:00', '09:30:00', 'CALL', 'COMPLETED', NULL, 9936, '2025-10-25 15:16:01.327799+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('c88d3714-c093-486f-b377-3c0336830c27', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', 'c4344695-7c25-4e92-b668-7412d4672e62', '2025-10-06', '09:00:00', '09:30:00', 'CALL', 'COMPLETED', NULL, 7596, '2025-10-24 22:00:54.525117+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('91b378d5-1eca-413b-9e36-550941c8a846', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', 'f484925f-10b9-40a8-8722-4286abd8b76f', '2025-10-06', '09:00:00', '09:30:00', 'CALL', 'COMPLETED', NULL, 12008, '2025-10-08 00:08:18.673304+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('de68e67b-e413-466a-b533-c50c411ae8d7', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-30', '09:00:00', '10:00:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-30 04:53:58.67177+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('68711fd5-00df-4bf2-ab5c-0f41cb41f553', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-30', '09:00:00', '10:00:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-30 04:57:55.470344+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('d61aa0ea-85d1-4a93-8584-bc36168601b3', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-30', '09:00:00', '10:00:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-30 04:58:14.653145+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('80d38ec1-995d-4df2-a0a7-aabaefea9641', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-30', '18:30:00', '19:30:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-30 05:25:31.741474+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('f5abba85-e30d-45ec-8b3a-ede32b934dc1', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-31', '09:00:00', '10:00:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-31 01:00:10.675351+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('955492b4-d43e-43f8-a2c1-90b8ac82eed7', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-31', '17:30:00', '18:30:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-31 05:28:04.760411+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('82d64d10-6fc6-4d84-8524-cc60f189e548', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-31', '21:00:00', '22:00:00', 'CALL', 'PENDING', NULL, 515520, '2025-10-31 05:34:53.317574+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('2db6ba5b-bc4b-44eb-8f58-fcd83627d7b2', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-31', '21:30:00', '22:30:00', 'CALL', 'PENDING', NULL, 70000, '2025-10-31 06:42:27.927035+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('12300dd6-883c-4a06-87a5-89e4f6aaf8bf', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-10-31', '18:30:00', '19:30:00', 'CALL', 'PENDING', NULL, 70000, '2025-10-31 06:43:28.776191+00', NULL);
INSERT INTO public.bookings (id, shaman_id, customer_id, slot_id, date, start_time, end_time, consultation_type, status, question, total_price, created_at, updated_at) VALUES ('73953f2b-e848-4141-a4b4-d918772d0e6b', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'f7925304-831d-4db6-a042-50f313a01d41', NULL, '2025-11-20', '16:00:00', '17:00:00', 'CALL', 'PENDING', NULL, 70000, '2025-11-03 00:36:29.98166+00', NULL);


--
-- Data for Name: consultations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('b60952d4-3c82-4e5d-bb9e-b047a5efdac8', 'b78b3b27-d8e4-4343-a629-94866c49f4ad', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'CALL', '2025-10-23 09:00:00+00', '2025-10-23 09:30:00+00', 30, 'COMPLETED', 13209, NULL, '2025-10-04 00:02:09.131286+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('1b9a9ef0-bf70-47ab-8cbd-0469882fa92b', '7876281c-19e7-4eb5-b714-e67464ca5e4d', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'CALL', '2025-10-29 09:00:00+00', '2025-10-29 09:30:00+00', 30, 'COMPLETED', 14706, NULL, '2025-10-25 07:22:05.34328+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('5292e240-1a0c-45e9-99ce-52c794b23a68', 'f7424d28-4d2d-4726-8469-c1d0c60305e6', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'CALL', '2025-10-15 09:00:00+00', '2025-10-15 09:30:00+00', 30, 'COMPLETED', 9936, NULL, '2025-10-25 15:16:01.327799+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('87a0ccfa-de5b-4505-bab6-edcb742f975e', 'c88d3714-c093-486f-b377-3c0336830c27', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'CALL', '2025-10-06 09:00:00+00', '2025-10-06 09:30:00+00', 30, 'COMPLETED', 7596, NULL, '2025-10-24 22:00:54.525117+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('1e9a21d9-98ab-4703-bd8a-b6051d9e79fe', '91b378d5-1eca-413b-9e36-550941c8a846', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 'CALL', '2025-10-06 09:00:00+00', '2025-10-06 09:30:00+00', 30, 'COMPLETED', 12008, NULL, '2025-10-08 00:08:18.673304+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('2235ddf9-4c20-43f4-b928-548d51177541', '82d64d10-6fc6-4d84-8524-cc60f189e548', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-31 21:00:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 05:34:53.331101+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('8efeb55b-0059-4137-a88c-6fb4323d66a8', '955492b4-d43e-43f8-a2c1-90b8ac82eed7', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-31 17:30:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 06:20:57.316878+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('15429028-7675-470b-8d62-e5339d7dc085', '80d38ec1-995d-4df2-a0a7-aabaefea9641', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-30 18:30:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 06:20:57.380223+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('c841fec4-fbde-4ffc-8a3e-701478d367aa', 'de68e67b-e413-466a-b533-c50c411ae8d7', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-30 09:00:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 06:20:57.400099+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('d9ff8d7d-ef62-48ab-ab49-7af29ac84f27', 'd61aa0ea-85d1-4a93-8584-bc36168601b3', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-30 09:00:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 06:20:57.409156+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('a9b8c77d-97a5-4860-9b4e-202816349e28', '68711fd5-00df-4bf2-ab5c-0f41cb41f553', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-30 09:00:00+00', NULL, 60, 'SCHEDULED', 515520, NULL, '2025-10-31 06:20:57.421589+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('99c75802-6751-4fb5-a58f-b78a3887f3c4', 'f5abba85-e30d-45ec-8b3a-ede32b934dc1', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 'CALL', '2025-10-31 09:00:00+00', '2025-10-31 06:41:27.074878+00', 60, 'COMPLETED', 515520, NULL, '2025-10-31 06:20:57.364231+00', '2025-10-31 06:41:27.066646+00');
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('67ac55fe-145a-4f70-ad10-b19365502844', '2db6ba5b-bc4b-44eb-8f58-fcd83627d7b2', 'f7925304-831d-4db6-a042-50f313a01d41', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'CALL', '2025-10-31 21:30:00+00', NULL, 60, 'SCHEDULED', 70000, NULL, '2025-10-31 06:42:27.942531+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('a8deb247-8e00-423b-b473-843b83274817', '12300dd6-883c-4a06-87a5-89e4f6aaf8bf', 'f7925304-831d-4db6-a042-50f313a01d41', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'CALL', '2025-10-31 18:30:00+00', NULL, 60, 'SCHEDULED', 70000, NULL, '2025-10-31 06:43:28.787357+00', NULL);
INSERT INTO public.consultations (id, booking_id, user_id, teacher_id, consultation_type, scheduled_at, completed_at, duration, status, total_price, question, created_at, updated_at) VALUES ('501503b7-9e0d-4bf5-bf08-59f3cf61819f', '73953f2b-e848-4141-a4b4-d918772d0e6b', 'f7925304-831d-4db6-a042-50f313a01d41', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', 'CALL', '2025-11-20 16:00:00+00', NULL, 60, 'SCHEDULED', 70000, NULL, '2025-11-03 00:36:29.99817+00', NULL);


--
-- Data for Name: favorite_teachers; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: inquiries; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.inquiries (id, user_id, title, content, status, created_at, updated_at) VALUES ('c2bbe3ce-b379-4d40-8094-fac63c392999', 'f7925304-831d-4db6-a042-50f313a01d41', '테스트', '테스트', 'OPEN', '2025-10-31 08:54:18.41238+00', NULL);


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.products (id, name, price, description, category, image_url, is_available, created_at, updated_at) VALUES (2, '금전운 수정', 25000, '재물운을 상승시키는 수정', '수정', 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=300&h=300&fit=crop', true, '2025-10-29 01:13:26.111714', '2025-10-29 01:13:26.111714');
INSERT INTO public.products (id, name, price, description, category, image_url, is_available, created_at, updated_at) VALUES (4, '행복 비누', 12000, '마음의 평화를 가져다주는 비누', '생활용품', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&h=300&fit=crop', true, '2025-10-29 01:13:26.111714', '2025-10-29 01:13:26.111714');
INSERT INTO public.products (id, name, price, description, category, image_url, is_available, created_at, updated_at) VALUES (5, '건강 향초', 18000, '몸과 마음을 정화하는 향초', '향초', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300&h=300&fit=crop', true, '2025-10-29 01:13:26.111714', '2025-10-29 01:13:26.111714');
INSERT INTO public.products (id, name, price, description, category, image_url, is_available, created_at, updated_at) VALUES (1, '행운의 부적', 15000, '운을 끌어오는 특별한 부적', '부적', 'http://localhost:8000/static/images/products/행운의부적.jpg', true, '2025-10-29 01:13:26.111714', '2025-10-29 01:13:26.111714');
INSERT INTO public.products (id, name, price, description, category, image_url, is_available, created_at, updated_at) VALUES (3, '사랑의 팔찌', 30000, '연애운을 높이는 팔찌', '액세서리', 'http://localhost:8000/static/images/products/사랑의팔찌.jpg', true, '2025-10-29 01:13:26.111714', '2025-10-29 01:13:26.111714');


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('0cc10fae-e1dc-454e-af73-ec82820853f8', 'b60952d4-3c82-4e5d-bb9e-b047a5efdac8', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 5, '처음 점을 봤는데 너무 좋았어요. 다음에도 꼭 상담받고 싶습니다.', '2025-10-26 23:50:47.311655+00', true);
INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('2181ff30-e4e2-473d-aa9f-73fe5725fad7', '1b9a9ef0-bf70-47ab-8cbd-0469882fa92b', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 4, '친절하고 자세한 상담 감사합니다. 덕분에 마음이 편해졌어요.', '2025-10-09 04:19:54.411197+00', true);
INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('3ff05221-2302-4187-822c-a2fdee58f959', '5292e240-1a0c-45e9-99ce-52c794b23a68', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 5, '처음 점을 봤는데 너무 좋았어요. 다음에도 꼭 상담받고 싶습니다.', '2025-10-12 02:40:25.992852+00', true);
INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('a8363d06-c11c-48c0-9ca9-47a625f9e441', '87a0ccfa-de5b-4505-bab6-edcb742f975e', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 4, '처음 점을 봤는데 너무 좋았어요. 다음에도 꼭 상담받고 싶습니다.', '2025-10-07 22:53:17.285848+00', true);
INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('d1f1ae35-0257-4805-badb-f16c000a59f7', '1e9a21d9-98ab-4703-bd8a-b6051d9e79fe', 'ef6719ff-0da4-4f8c-adf4-b3c2b69f3d85', '2c7f269d-efee-4e01-8fba-28bf84409aa6', 5, '정말 정확한 점술이었어요! 미래가 어떻게 될지 궁금했는데 명확하게 알려주셨습니다.', '2025-10-03 15:15:25.090488+00', true);
INSERT INTO public.reviews (id, consultation_id, user_id, teacher_id, rating, comment, created_at, is_public) VALUES ('3da07e6c-053b-46c4-9876-72b250f530a7', '99c75802-6751-4fb5-a58f-b78a3887f3c4', 'f7925304-831d-4db6-a042-50f313a01d41', '0e49220f-ac2e-4246-91eb-c149de0daa38', 4, 'ㄴㄴㄴ', '2025-10-31 06:41:27.066646+00', true);


--
-- Data for Name: shaman_profiles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('b7ffc959-d5d7-485b-94cb-8b491f70daef', '2c7f269d-efee-4e01-8fba-28bf84409aa6', '["사주", "타로", "금전운"]', 15, '30년 경력의 전통 사주 명인입니다. 정확한 사주와 타로로 당신의 운명을 읽어드립니다.', 5000, NULL, NULL, NULL, NULL, '2025-10-28 05:48:12.551129+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('a7c6ae41-6730-47d7-ab8e-8ee5d0d5fde5', '93c9996b-8ef0-48f1-b617-0a5165fce194', '["연애운", "궁합", "사업운"]', 20, '샤머니즘의 정수를 담은 현대적 점술가입니다. 연애와 사업운을 정확히 점쳐드립니다.', 7000, NULL, NULL, NULL, NULL, '2025-10-28 05:48:12.551129+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('373beabe-f4de-49fa-a2d2-0a222c5b61cc', 'd48fcc4b-0046-479e-bd3f-aea6f03ae60c', '["건강운", "가족운", "학업운"]', 25, '불교와 도교의 지혜를 융합한 현명한 스승입니다. 건강과 가족의 평안을 기원해드립니다.', 6000, NULL, NULL, NULL, NULL, '2025-10-28 05:48:12.551129+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('b2710bfd-d55b-4a08-a88a-ee2219aef4d8', '2c7f269d-efee-4e01-8fba-28bf84409aa6', '["타로", "사주", "궁합"]', 18, '20년 경력의 전문 무당으로 정확한 점술을 제공합니다.', 8803, NULL, 5, 46, true, '2025-10-29 01:12:32.50533+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('992b6c6b-b7c6-4475-9305-b43b1b8ab2ec', '93c9996b-8ef0-48f1-b617-0a5165fce194', '["타로", "사주", "궁합"]', 17, '신통력이 뛰어난 샤먼으로 미래를 정확히 예측합니다.', 5545, NULL, 5, 19, true, '2025-10-29 01:12:32.50533+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('33790741-b05e-4be0-a8e7-cf00048ce670', 'd48fcc4b-0046-479e-bd3f-aea6f03ae60c', '["타로", "사주", "궁합"]', 15, '불교와 무속을 결합한 독특한 점술을 제공합니다.', 5947, NULL, 5, 16, true, '2025-10-29 01:12:32.50533+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('63362b5b-b921-46d2-8a7e-bc1fcd9aea42', '104df8a4-b4c1-4c7b-89eb-2f68d0e417b0', '["타로", "사주", "궁합"]', 16, '불교와 무속을 결합한 독특한 점술을 제공합니다.', 6147, NULL, 5, 28, true, '2025-10-29 01:12:32.50533+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('9bfcf7de-eb6a-41d4-a227-e16afe18048a', '08608561-7953-473f-b76a-47dfbfb2eca1', '["타로", "사주", "궁합"]', 19, '복과 덕을 기원하는 전문 무당입니다.', 7751, NULL, 5, 24, true, '2025-10-29 01:12:32.50533+00', NULL);
INSERT INTO public.shaman_profiles (id, user_id, specialties, experience, description, price_per_minute, certification_url, rating, review_count, is_online, created_at, updated_at) VALUES ('4e929d67-fd12-40ea-8829-05cf0c2e5aba', '0e49220f-ac2e-4246-91eb-c149de0daa38', '["타로", "사주", "궁합"]', 21, '신통력이 뛰어난 무당으로 정확한 예언을 합니다.', 8592, NULL, 4, 1, true, '2025-10-29 01:12:32.50533+00', '2025-10-31 06:41:27.079246+00');


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 5, true);


--
-- PostgreSQL database dump complete
--

\unrestrict slQolPMNIeh5oyzp2cgxbQPGSQHv2NvkdUVbmbo3JXvXxoENJogwlaLkwyX04Ik

