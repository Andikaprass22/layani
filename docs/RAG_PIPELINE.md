# RAG Pipeline & Grounding Rules: LAYANI MVP

## Alur Pemrosesan Pertanyaan (`POST /api/assistant`)

1. **Validasi & Pembatasan Laju (`app/api/assistant/route.ts`)**:
   - Validasi payload dengan `assistantRequestSchema` (`question` 1–1000 karakter, opsional `categorySlug`, opsional `history` in-memory maks. 6 giliran terakhir).
   - Rate limiter in-memory per IP (20 permintaan per menit).
   - Tidak mencatat pertanyaan atau percakapan warga ke log server maupun basis data.
2. **Deteksi Percakapan Santai vs Prosedural (`lib/ai/rag.ts`)**:
   - `isCasualConversation(question)` memeriksa kata kunci prosedural dengan word-boundary (`PROCEDURAL_INTENT_REGEX`).
   - Sapaan atau basa-basi non-prosedural diarahkan ke `generateCasualReply` (`store: false`) dengan instruksi ramah ala percakapan sehari-hari sambil melarang keras mengarang syarat, tarif, jadwal, alamat, atau meminta data pribadi sensitif.
3. **Embedding & Vector Retrieval (`lib/ai/gemini.ts`, `lib/ai/retrieval.ts`)**:
   - Normalisasi pertanyaan dan deteksi kategori (`administrasi`, `kesehatan`, `pendidikan`).
   - Bangkitkan embedding 768-dimensi melalui `gemini-embedding-001`.
   - Query `DocumentChunk` via `prisma.$queryRaw` menggunakan jarak kosinus `<=>` yang dibatasi ketat pada dokumen berstatus `verificationStatus = 'ACTIVE'`.
4. **Evidence Sufficiency Gate**:
   - Sebelum memanggil LLM untuk jawaban prosedural, sistem memeriksa apakah terdapat minimal satu chunk `ACTIVE` dengan skor kesamaan `>= 0.45`.
   - Jika tidak mencukupi, sistem langsung mengembalikan status `insufficient_evidence` beserta rujukan instansi aktif dari direktori ter-cache—tanpa pernah menebak jawaban.
5. **Grounded Structured Generation & Verifikasi Sitasi**:
   - Memanggil model Gemini aktif (`GEMINI_MODEL`, dengan `store: false`) menggunakan schema JSON terstruktur (`directAnswer`, `explanation`, `steps`, `checklist`, `importantNotes`, `sufficientEvidence`, `usedChunkIds`).
   - `GROUNDED_SYSTEM_INSTRUCTION` mewajibkan perlakuan teks dokumen sebagai data tidak terpercaya (anti-prompt-injection), membedakan aturan nasional vs daerah, melaporkan konflik antar sumber, dan membatasi topik kesehatan hanya pada navigasi layanan.
   - `verifyCitationsAgainstChunks` membuang semua `usedChunkIds` yang tidak berasal dari hasil retrieval aktif sebelum merender `SourceCard`.
