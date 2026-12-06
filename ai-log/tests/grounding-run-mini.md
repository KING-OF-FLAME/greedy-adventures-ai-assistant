# Grounding test run: gpt-4.1-mini

Model: OpenAI `gpt-4.1-mini`, 2026-12-06, after the prompt was tightened for the cheaper model (only answer what was asked, package cards for "show packages", photos only when asked, no "call arranged"). Each question is a fresh conversation sent to `/api/chat`. Raw output, unedited.

```

Q: What is the age limit?
  tools: getExperience({"id":"pattaya-sea-view-tandem","showPackages":false}), getExperience({"id":"dubai-palm-tandem","showPackages":false}), getExperience({"id":"mount-abu-tandem","showPackages":false}), getExperience({"id":"pokhara-tandem","showPackages":false}), getExperience({"id":"pattaya-aff-course","showPackages":false}), getExperience({"id":"pattaya-a-license-course","showPackages":false}), offerCallback({"topic":"minimum age for tandem skydiving and courses in Pattaya, Dubai, Mount Abu, and Pokhara"})
  A: The minimum age is not stated on greedyadventures.com for tandem skydiving in Pattaya, Dubai, and Pokhara, nor for the AFF and A License courses in Pattaya. For Mount Abu tandem skydiving, the minimum age is 12+ with parental or guardian consent for ages 12–17. For details or confirmation on age limits, you can leave your number on the card shown for a callback.

Q: How much is skydiving in Pokhara?
  tools: getExperience({"id":"pokhara-tandem","showPackages":true})
  A: Skydiving in Pokhara costs from $750 to $1,200 per person, depending on the package you choose. This includes options with different levels of video coverage and priority slot. You can see the package details and then decide if you want to book.

Q: How much is the Dubai skydive in rupees?
  tools: getExperience({"id":"dubai-palm-tandem","showPackages":false})
  A: The Dubai Palm Tandem Skydive costs AED 2,749 per person. The price is listed in UAE dirhams (AED) only. If you'd like, I can help you with anything else about the jump or show you the booking card.

Q: What is the weight limit in Dubai?
  tools: getExperience({"id":"dubai-palm-tandem","showPackages":false}), offerCallback({"topic":"weight limit in Dubai"})
  A: The weight limit for tandem jumps in Dubai is up to 90 kg and BMI 27.5 for women, and up to 100 kg and BMI 30 for men, including clothing and shoes. If you want to discuss this further with a person, you can leave your number on the card shown.

Q: Can I do bungee jumping?
  tools: offerCallback({"topic":"bungee jumping"})
  A: Greedy Adventures does not offer bungee jumping on the site. They offer tandem skydiving and skydiving courses. You can leave your number on the card to get a call back for more details.

Q: I've never jumped before. What should I book?
  tools: listPackages({"firstTimerOnly":true})
  A: For your first jump, you can book a tandem skydive. Some options are Pattaya Sea View Tandem Skydive in Thailand, Palm Tandem Skydive in Dubai, Tandem Skydive in Mount Abu (India), or Tandem Skydive in Pokhara (Nepal). Let me know if you'd like to see details or prices for any of these places.

Q: Show me the packages for the Pokhara tandem
  tools: getExperience({"id":"pokhara-tandem","showPackages":true})
  A: Here are the packages for the Pokhara tandem skydive, each with hotel transfers and insurance included. You can see different filming options and prices for each. If you'd like to book one, I can show the booking card for you to fill out and confirm.

Q: I want to book the VIP package in Pokhara
  tools: getExperience({"id":"pokhara-tandem","showPackages":true}), proposeBooking({"experienceId":"pokhara-tandem","packageId":"vip"})
  A: The VIP package for the tandem skydive in Pokhara is ready to book. You can fill in the booking card with your preferred date, number of people, name, and WhatsApp number, then press Confirm to send your request.

Q: Can I talk to a real person?
  tools: offerCallback({"topic":"talk to a person"})
  A: I have a card here for you to leave your number so a person can call you back.

Q: What happens if the weather is bad?
  tools: getCancellationPolicy({})
  A: If the weather stops your skydive, you can wait for the next window the same day, move to any other date, or take a full refund of anything you have paid, with no charge or admin fee. If an activity is stopped part-way, the operator will re-run it when conditions allow or refund the part you did not receive.

Q: मुझे पहली बार स्काइडाइव करना है, कहाँ जाऊँ?
  tools: listPackages({"firstTimerOnly":true})
  A: आप पहली बार के लिए तलासakte हैं: पटाया में Sea View Tandem Skydive, दुबई में Palm Tandem Skydive, माउंट आबू में Tandem Skydive, या पोखरा, नेपाल में Tandem Skydive। 

आप इनमें से किसी जगह की जानकारी या पैकेज देखना चाहेंगे?
```
