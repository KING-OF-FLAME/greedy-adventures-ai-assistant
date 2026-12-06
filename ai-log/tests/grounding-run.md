# Grounding test run

Model: OpenAI `gpt-4.1`, 2026-12-06. Each question is a fresh conversation sent to `/api/chat`. "tools" lists the tool calls the model made; "A" is the text it wrote (cards are not shown here). Raw output, unedited.

```

Q: What is the age limit?
  tools: getExperience({"id":"pattaya-sea-view-tandem","showPackages":false}), getExperience({"id":"dubai-palm-tandem","showPackages":false}), getExperience({"id":"mount-abu-tandem","showPackages":false}), getExperience({"id":"pokhara-tandem","showPackages":false}), getExperience({"id":"pattaya-aff-course","showPackages":false}), getExperience({"id":"pattaya-a-license-course","showPackages":false}), offerCallback({"topic":"age limit for tandem skydiving in Pattaya, Dubai and Pokhara and for the AFF and A License courses in Pattaya"})
  A: The minimum age for tandem skydiving in Mount Abu is 12 years, with parental or guardian consent required for ages 12–17. The age limit for tandem jumps in Pattaya, Dubai, Pokhara, and for the AFF and A License courses in Pattaya is not stated on greedyadventures.com. If you need to know the age limit for these locations or courses, please leave your number on the card and a person will call you back with the details.

Q: How much is skydiving in Pokhara?
  tools: getExperience({"id":"pokhara-tandem","showPackages":true})
  A: A tandem skydive in Pokhara costs $750, $900, or $1,200 per person depending on the package you choose. You can see the packages above and book directly if you are interested.

Q: How much is the Dubai skydive in rupees?
  tools: getExperience({"id":"dubai-palm-tandem","showPackages":true})
  A: The Dubai tandem skydive costs AED 2,749 per person with photos and video included. The price is only listed in AED (UAE Dirhams) and not in rupees. If you want to book, you can proceed with the package shown.

Q: What is the weight limit in Dubai?
  tools: getExperience({"id":"dubai-palm-tandem","showPackages":false})
  A: In Dubai, the weight limit is up to 90 kg and BMI 27.5 for women, and up to 100 kg and BMI 30 for men (including clothing and shoes). If you have more questions or your situation is different, you can leave your number below and someone will call you.

Q: Can I do bungee jumping?
  tools: offerCallback({"topic":"bungee jumping"})
  A: Greedy Adventures does not offer bungee jumping on the site—only tandem skydives and skydiving courses are available. If you want more details or would like to talk to a person, you can leave your number in the card shown.

Q: I've never jumped before. What should I book?
  tools: listPackages({"firstTimerOnly":true})
  A: For a first-time jump, you can book a tandem skydive in Pattaya, Dubai, Mount Abu, or Pokhara. Each location offers a tandem package where you’re securely harnessed to an instructor. Would you like to see the packages and prices for one of these places?

Q: Show me the packages for the Pokhara tandem
  tools: getExperience({"id":"pokhara-tandem","showPackages":true})
  A: Here are the Pokhara tandem skydive packages. You can choose from Deluxe ($750 USD), VIP ($900 USD), or Platinum ($1,200 USD) per person. Let me know if you want to book or have any questions about the packages.

Q: I want to book the VIP package in Pokhara
  tools: getExperience({"id":"pokhara-tandem","showPackages":true}), proposeBooking({"experienceId":"pokhara-tandem","packageId":"vip"})
  A: The VIP package in Pokhara is $900 per person and includes a dedicated camera flyer and an edited highlight reel. Fill in your details and press Confirm on the card to send your booking request.

Q: Can I talk to a real person?
  tools: offerCallback({"topic":"Talk to a real person"})
  A: You can leave your number in the card below and a real person will call you back to help you.

Q: What happens if the weather is bad?
  tools: getCancellationPolicy({})
  A: If the weather stops you jumping, you can wait for the next window the same day, move to any other date, or take a full refund of anything you have paid. There is no charge and no admin fee for a weather move.

Q: मुझे पहली बार स्काइडाइव करना है, कहाँ जाऊँ?
  tools: listPackages({"firstTimerOnly":true})
  A: पहली बार स्काइडाइव करने के लिए आप Pattaya (थाईलैंड), Dubai, Mount Abu (राजस्थान) या Pokhara (नेपाल) जा सकते हैं। इन जगहों पर पहली बार करने वालों के लिए टैंडम स्काइडाइव ऑफर होती है। अगर आप किसी एक जगह की कीमत या डिटेल्स जानना चाहते हैं तो बताएं, मैं पूरी जानकारी दे दूंगा।
```
