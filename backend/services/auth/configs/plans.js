// Plans sold on /billing. Prices are in paise (1 INR = 100 paise).
export const PLANS = {
    free: {
        id: "free",
        name: "Free",
        pricePaise: 0,
        coins: 150,
        features: [
            "150 Interview Coins",
            "Resume Builder",
            "Resume Scorer",
            "Roadmap Generator",
        ],
    },
    starter: {
        id: "starter",
        name: "Starter",
        pricePaise: 4900,
        coins: 1000,
        popular: true,
        features: [
            "1000 Interview Coins",
            "Up to 50 AI Mock Interviews",
            "Resume Scorer & Resume Builder included",
            "Detailed reports with ideal answers",
        ],
    },
}

export const getPlan = (id) => PLANS[id] || null
