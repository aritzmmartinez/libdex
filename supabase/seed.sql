-- =====================================================================
-- LIBDEX — SEED DATA (investment books, English)
-- 1. Go to Supabase Dashboard → Authentication → Users → copy your user ID
-- 2. Replace all occurrences of YOUR_USER_ID_HERE with your actual UUID
-- 3. Run in: Supabase Dashboard → SQL Editor → New query
-- =====================================================================

do $$
declare
  uid uuid := 'YOUR_USER_ID_HERE';

  -- books
  b1 uuid := gen_random_uuid();
  b2 uuid := gen_random_uuid();
  b3 uuid := gen_random_uuid();
  b4 uuid := gen_random_uuid();
  b5 uuid := gen_random_uuid();

  -- tags
  t_investing  uuid := gen_random_uuid();
  t_psychology uuid := gen_random_uuid();
  t_classic    uuid := gen_random_uuid();
  t_passive    uuid := gen_random_uuid();
  t_mindset    uuid := gen_random_uuid();

  -- chapters (b1 - The Psychology of Money)
  c1_1 uuid := gen_random_uuid();
  c1_2 uuid := gen_random_uuid();
  c1_3 uuid := gen_random_uuid();
  c1_4 uuid := gen_random_uuid();
  c1_5 uuid := gen_random_uuid();

  -- chapters (b2 - The Intelligent Investor)
  c2_1 uuid := gen_random_uuid();
  c2_2 uuid := gen_random_uuid();
  c2_3 uuid := gen_random_uuid();

begin

  -- ── BOOKS ──────────────────────────────────────────────────────────

  insert into public.books (id, user_id, title, author, cover_url, total_chapters, started_at, finished_at, global_rating, status, global_summary, top_ideas, next_book) values
  (
    b1, uid,
    'The Psychology of Money',
    'Morgan Housel',
    'https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg',
    20,
    '2026-04-01', null,
    null,
    'reading',
    'Housel argues that financial success has less to do with intelligence or spreadsheets and more to do with behavior — how you handle greed, fear, uncertainty and time. The first five chapters alone reframe how I think about luck, risk and the danger of moving goalposts.',
    array[
      'Your personal financial history shapes your money beliefs more than any book or course',
      'Luck and risk are mirror images — humility about success and failure follows naturally',
      'Compounding requires staying in the game above all else: don''t go broke, don''t panic-sell'
    ],
    'Same as Ever – Morgan Housel'
  ),
  (
    b2, uid,
    'The Intelligent Investor',
    'Benjamin Graham',
    'https://covers.openlibrary.org/b/isbn/9780060555665-L.jpg',
    20,
    '2026-01-10', '2026-03-15',
    5,
    'finished',
    'The definitive book on value investing. Graham''s core message: the market is a voting machine short-term, a weighing machine long-term. Buy businesses, not tickers. Margin of safety above all else.',
    array[
      'Mr. Market is your servant, not your guide — use his mood swings, don''t follow them',
      'Margin of safety is the central concept of investing: always pay less than intrinsic value',
      'The investor''s chief problem — and worst enemy — is likely to be himself'
    ],
    'Security Analysis – Benjamin Graham & David Dodd'
  ),
  (
    b3, uid,
    'A Random Walk Down Wall Street',
    'Burton G. Malkiel',
    'https://covers.openlibrary.org/b/isbn/9780393358384-L.jpg',
    13,
    null, null,
    null,
    'pending',
    null,
    '{}',
    null
  ),
  (
    b4, uid,
    'The Little Book of Common Sense Investing',
    'John C. Bogle',
    'https://covers.openlibrary.org/b/isbn/9781119404507-L.jpg',
    18,
    '2026-02-20', '2026-04-05',
    4,
    'finished',
    'Bogle''s case for index funds is airtight: costs compound just like returns do, only in reverse. The average investor captures the market return minus costs — so minimize costs and capture almost all of it.',
    array[
      'Don''t look for the needle in the haystack — buy the haystack',
      'Investment returns are real; market returns are ephemeral — costs eat the difference',
      'Time in the market beats timing the market, every single time'
    ],
    'The Psychology of Money – Morgan Housel'
  ),
  (
    b5, uid,
    'Rich Dad Poor Dad',
    'Robert T. Kiyosaki',
    'https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg',
    9,
    '2025-11-01', '2025-12-20',
    3,
    'finished',
    'A useful primer on financial mindset more than financial mechanics. The rich/poor dad framing oversimplifies, but the core idea — assets put money in your pocket, liabilities take it out — is worth internalizing.',
    array[
      'Assets put money in your pocket; liabilities take money out — know which is which',
      'The poor and middle class work for money; the rich have money work for them',
      'Financial literacy is not taught in school — you have to seek it yourself'
    ],
    null
  );

  -- ── TAGS ───────────────────────────────────────────────────────────

  insert into public.tags (id, user_id, name, color) values
  (t_investing,  uid, 'Investing',  '#2563EB'),
  (t_psychology, uid, 'Psychology', '#7C3AED'),
  (t_classic,    uid, 'Classic',    '#B45309'),
  (t_passive,    uid, 'Passive',    '#059669'),
  (t_mindset,    uid, 'Mindset',    '#DC2626');

  -- ── BOOK TAGS ──────────────────────────────────────────────────────

  insert into public.book_tags (book_id, tag_id) values
  (b1, t_psychology), (b1, t_mindset),   (b1, t_investing),
  (b2, t_classic),    (b2, t_investing),
  (b3, t_passive),    (b3, t_investing),
  (b4, t_passive),    (b4, t_investing),
  (b5, t_mindset);

  -- ── CHAPTERS — The Psychology of Money ────────────────────────────

  insert into public.chapters (id, book_id, chapter_number, main_idea, highlights, personal_connection, doubts, completed) values
  (
    c1_1, b1, 1,
    'No one is crazy — financial decisions are shaped by personal history, not logic',
    'People who grew up in different decades with wildly different inflation and market experiences develop completely different intuitions about money. Neither is wrong — they are just working with different data.',
    'My parents'' conservative view of debt makes total sense when I consider their experience. I shouldn''t dismiss older generations'' caution as ignorance.',
    'How do I calibrate when my own experience is too limited to form good intuitions?',
    true
  ),
  (
    c1_2, b1, 2,
    'Luck and risk are the same force — outcomes are never purely about skill',
    'Bill Gates went to one of the only high schools in the world with a computer in 1968. His friend Kent Evans, equally talented, died in a mountaineering accident before graduating. Success and failure are more luck-driven than we admit.',
    'I need to judge my own investment results less by outcome and more by the quality of the decision at the time it was made.',
    'If luck plays such a large role, how do I build repeatable processes instead of chasing outcomes?',
    true
  ),
  (
    c1_3, b1, 3,
    'Enough — knowing when to stop is one of the hardest financial skills',
    'Rajat Gupta had $100M and risked it all for more. The hardest financial skill is getting the goalpost to stop moving. "Enough" is not too little — it is realizing that chasing more is the riskiest move of all.',
    'I tend to keep upgrading my goals without pausing to appreciate what I''ve already built. Worth defining what "enough" looks like before I get there.',
    null,
    true
  ),
  (
    c1_4, b1, 4,
    'Compounding rewards patience above all else — the gains are invisible until they''re enormous',
    '96% of Warren Buffett''s net worth came after his 65th birthday. Compounding is not intuitive — the numbers feel small for decades, then astronomical. The trick is not dying, going broke, or giving up.',
    'I tend to judge investment strategies over 2-3 year windows. That''s completely the wrong timeframe for compounding to work.',
    'How do I mentally sustain a long-term strategy when short-term results look mediocre?',
    true
  ),
  (
    c1_5, b1, 5,
    'Getting wealthy and staying wealthy are two completely different skills',
    'Getting money requires optimism, risk-taking, and offense. Keeping money requires humility, fear, and defense. The skills contradict each other — you need to hold both simultaneously.',
    'I am probably better at the offensive side. Deliberately building more defensive habits: emergency fund, no leverage, avoiding concentrated bets.',
    null,
    false
  );

  -- ── CHAPTERS — The Intelligent Investor ───────────────────────────

  insert into public.chapters (id, book_id, chapter_number, main_idea, highlights, personal_connection, doubts, completed) values
  (
    c2_1, b2, 1,
    'Investment vs. speculation — the distinction is fundamental and most people get it wrong',
    'An investment operation is one which, upon thorough analysis, promises safety of principal and an adequate return. Operations not meeting these requirements are speculative. Most of what retail investors do is speculation dressed as investment.',
    'Buying stocks based on price momentum or tips is speculation. I need to be honest about which category my past decisions fell into.',
    'Where exactly is the line between calculated risk and speculation?',
    true
  ),
  (
    c2_2, b2, 2,
    'The investor and inflation — bonds are not as safe as they look',
    'Inflation is the investor''s invisible tax. A bond that pays 4% in a 5% inflation environment is a guaranteed loss in real terms. Stocks, despite volatility, have historically been better inflation hedges over long periods.',
    'I had always thought of bonds as "safe." Rethinking that — safe from volatility is not the same as safe from purchasing power erosion.',
    'How should the allocation between stocks and bonds shift as inflation expectations change?',
    true
  ),
  (
    c2_3, b2, 8,
    'Mr. Market — treat market fluctuations as your servant, never your guide',
    'Imagine Mr. Market as a business partner who quotes you a price every day. Sometimes euphoric, sometimes depressed. You are never obligated to trade with him. His irrationality is your opportunity, not your signal.',
    'The market going down is bad news for my portfolio but good news for future purchases. Reframing volatility as opportunity is the mental shift that separates investors from speculators.',
    null,
    true
  );

  -- ── GLOSSARY — The Intelligent Investor ───────────────────────────

  insert into public.glossary_entries (book_id, term, definition) values
  (b2, 'Margin of Safety', 'The difference between a security''s intrinsic value and its market price. The larger the margin, the lower the downside risk. Graham''s single most important concept.'),
  (b2, 'Mr. Market', 'Graham''s allegory for the stock market: an emotional business partner who offers to buy or sell shares every day at prices driven by mood, not fundamentals.'),
  (b2, 'Intrinsic Value', 'The real economic value of a business based on its assets, earnings, dividends and future prospects — independent of its current market price.'),
  (b2, 'Defensive Investor', 'An investor who prioritizes safety and simplicity: diversified portfolio, regular rebalancing, no market timing. Aims for adequate returns with minimal effort and risk.'),
  (b2, 'Enterprising Investor', 'An investor willing to devote time and skill to find securities mispriced by the market. Higher potential returns in exchange for significantly more work and discipline.');

  -- ── GLOSSARY — The Psychology of Money ────────────────────────────

  insert into public.glossary_entries (book_id, term, definition) values
  (b1, 'Tail Events', 'Rare, extreme outcomes that drive a disproportionate share of all results. In investing, a small number of companies account for most of the market''s long-term returns.'),
  (b1, 'Reasonable vs Rational', 'Housel''s distinction: being mathematically rational is not always the best financial strategy. Being reasonable — accounting for emotions and real-life constraints — leads to better long-term outcomes.'),
  (b1, 'Wealth vs Rich', 'Rich is visible income and spending. Wealth is accumulated assets not spent. Wealth is what you don''t see — it is the cars not bought, the upgrades not made.'),
  (b1, 'Compounding', 'The process where returns generate their own returns over time. Counter-intuitive in the short run, overwhelming in the long run. Requires patience and avoiding interruptions.'),
  (b1, 'Room for Error', 'Building a margin of safety into financial plans to survive unexpected events. The gap between what could go wrong and what would be catastrophic.');

  -- ── CHAPTER QUOTES — The Psychology of Money ──────────────────────

  insert into public.chapter_quotes (chapter_id, quote_text) values
  (c1_1, 'No one is crazy. We all make decisions based on our own unique experiences that seem to make sense to us in a given moment.'),
  (c1_2, 'The line between bold and reckless can be thin, and you don''t know you''ve crossed it until it''s too late.'),
  (c1_3, 'There is no reason to risk what you have and need for what you don''t have and don''t need.'),
  (c1_4, 'The most powerful and least intuitive force in finance: compounding.'),
  (c1_5, 'Getting money requires taking risks, being optimistic, and putting yourself out there. But keeping money requires the opposite of taking risk.');

  -- ── CHAPTER QUOTES — The Intelligent Investor ─────────────────────

  insert into public.chapter_quotes (chapter_id, quote_text) values
  (c2_1, 'The investor''s chief problem — and even his worst enemy — is likely to be himself.'),
  (c2_3, 'The stock market is a device for transferring money from the impatient to the patient.');

end $$;
