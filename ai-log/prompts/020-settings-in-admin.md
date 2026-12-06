Relayed from the planning chat (session_01LZdYPdeaJDzfr9ekspE8g3) on 2026-12-06. Yash's own words as the server copied them, in order:

16:22 इसमें थोड़े से चेंजेस करने हैं ... एडमिन पैनल से पासवर्ड भी चेंज कर पाए और मतलब जो वेरिएबल्स है वो भी चेंज कर पाए, पॉसिबल है क्या ऐसा? तो करवा दो ना प्लीज़।

16:23 ओके, तो करवा दो प्लीज़।

Planning chat's note with it: a Settings section in /admin for the provider, model, keys and the admin password. The password change asks for the current one and is stored as a hash; ADMIN_PASSWORD stays the fallback and the way back in. Keys are encrypted and write-only (only "set" or the last 4 characters shown) and can be cleared back to the environment. The Supabase keys, CRON_SECRET, the encryption key and EMBED_ALLOWED_ORIGINS stay in the environment, with one line in the page saying why. Test both paths, push to main, and report back.
