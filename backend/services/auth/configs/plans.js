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
        pricePaise: 100,
        coins: 300,
        popular: true,
        features: [
            "300 Interview Coins",
            "Unlimited Resume Score",
            "Unlimited Roadmaps",
            "Priority AI Response",
        ],
    },
}

export const getPlan = (id) => PLANS[id] || null
