import type { ReactNode } from "react";

export type EditorialSection = {
  heading: string;
  paragraphs: ReactNode[];
  points?: string[];
};

export type EditorialContent = {
  label: string;
  title: string;
  description: string;
  introduction: string;
  keywords: string[];
  sections: EditorialSection[];
  closingTitle: string;
  closingDescription: string;
  buttonLabel: string;
  buttonHref: string;
};

export const editorialContent: Record<string, EditorialContent> = {
  personalisation: {
    label: "OUR SERVICES",
    title: "Made Personal.",
    description:
      "A fragrance experience that reflects your individuality.",
    introduction:
      "",
    keywords: ["Individuality", "Expression", "Meaning"],
    sections: [
      {
        heading: "A fragrance that tells your story",
        paragraphs: [
          "Every individual has a distinct relationship with fragrance. Personalisation allows you to make that relationship more meaningful through thoughtful choices and individual details.",
          "Whether selecting a fragrance for yourself or creating a thoughtful gift, we believe the smallest details can make an experience memorable.",
        ],
      },
      {
        heading: "Thoughtful details",
        paragraphs: [
          "From selecting a scent to choosing the finishing touches, our approach is centred around creating an experience that feels considered and personal.",
        ],
        points: [
          "Discover fragrances that reflect your preferences.",
          "Choose a meaningful fragrance for someone special.",
          "Explore available personalisation options with our team.",
        ],
      },
      {
        heading: "Created around you",
        paragraphs: [
          "Our team is here to help you explore the available options and make your fragrance experience more personal.",
        ],
      },
    ],
    closingTitle: "Make it uniquely yours.",
    closingDescription:
      "Discover a fragrance experience shaped around your preferences.",
    buttonLabel: "CONTACT US",
    buttonHref: "/contact",
  },

  "gift-wrapping": {
    label: "OUR SERVICES",
    title: "The Art of Gifting.",
    description:
      "Beautifully considered details for moments worth remembering.",
    introduction:
      "",
    keywords: ["Thoughtful", "Elegant", "Memorable"],
    sections: [
      {
        heading: "A beautiful first impression",
        paragraphs: [
          "The presentation of a gift is part of its story. Thoughtful wrapping transforms a fragrance into an experience that feels special from the very first moment.",
          "Our approach to gifting reflects the elegance and attention to detail that define Arabian Perfumes.",
        ],
      },
      {
        heading: "For every occasion",
        paragraphs: [
          "Whether celebrating a milestone, expressing appreciation or simply making someone's day, a beautifully presented fragrance is a thoughtful gesture.",
        ],
        points: [
          "Birthdays and personal celebrations.",
          "Anniversaries and meaningful occasions.",
          "Corporate gifting and special gestures.",
        ],
      },
      {
        heading: "Make every detail count",
        paragraphs: [
          "For information about available gift-wrapping options, please contact our team before placing your order.",
        ],
      },
    ],
    closingTitle: "Give something memorable.",
    closingDescription:
      "Let us help you make your next fragrance gift special.",
    buttonLabel: "ENQUIRE ABOUT GIFTING",
    buttonHref: "/contact",
  },

  collection: {
    label: "DISCOVER",
    title: "Our Collections.",
    description:
      "Explore the distinctive world of Arabian Perfumes.",
    introduction:
      "",
    keywords: ["Collections", "Character", "Discovery"],
    sections: [
      {
        heading: "A world of fragrance",
        paragraphs: [
          "Our collections invite you to explore different fragrance experiences, from expressive compositions to scents suited to everyday moments.",
          "Every fragrance has a story. Discover the character that speaks to you.",
        ],
      },
      {
        heading: "Explore at your own pace",
        paragraphs: [
          "Take time to discover the different compositions, understand their personalities and find the fragrances that complement your preferences.",
        ],
      },
    ],
    closingTitle: "Discover your next fragrance.",
    closingDescription:
      "Explore our complete range of fragrances and collections.",
    buttonLabel: "EXPLORE COLLECTION",
    buttonHref: "/collection",
  },

  "our-story": {
    label: "ABOUT US",
    title: "Our Story.",
    description:
      "An expression of Arabian heritage, fragrance and identity.",
    introduction:
      "",
    keywords: ["Heritage", "Identity", "Tradition"],
    sections: [
      {
        heading: "Arabian heritage, crafted into scent.",
        paragraphs: [
          <>
            Born in Kuwait, Arabian Perfumes began with the vision of its founder,{" "}
            <strong className="font-semibold text-[#302a23]">
              Fakhruddin
            </strong>
            , and a deep appreciation for the timeless art of fragrance.
          </>,
          <>
            Rooted in the rich heritage of Arabian perfumery and inspired by the
            evolving world of scents, our journey began with a simple belief:
            fragrance is more than something you wear; it is something you express.
          </>,
          <>
            What started as a passion has grown into a journey dedicated to
            discovering, celebrating and sharing the beauty of perfumery.
          </>,
          <>
            Inspired by the traditions of the region and the diversity of the modern
            fragrance world, Arabian Perfumes brings together heritage, character
            and individuality.
          </>,
          <>
            From Kuwait, with a passion for fragrance that knows no boundaries.
          </>,
          <>
            Arabian Perfumes — Kuwait’s home-grown fragrance house.
          </>,
        ],
      }
    ],
    closingTitle: "Discover Arabian Perfumes.",
    closingDescription:
      "Explore the fragrances and experiences that define our world.",
    buttonLabel: "DISCOVER OUR COLLECTIONS",
    buttonHref: "/collection",
  },

  "art-of-perfumery": {
    label: "OUR HERITAGE",
    title: "The Art of Perfumery.",
    description:
      "An appreciation of composition, character and craftsmanship.",
    introduction:
      "",
    keywords: ["Composition", "Craftsmanship", "Artistry"],
    sections: [
      {
        heading: "The language of fragrance",
        paragraphs: [
          "A fragrance is a composition of different aromatic elements. Each contributes to its character, creating an experience that evolves from the first impression to the lasting scent.",
        ],
      },
      {
        heading: "Understanding fragrance notes",
        paragraphs: [
          "Fragrance compositions are often described through three stages: top notes, heart notes and base notes. Together, they help explain the changing character of a perfume.",
        ],
        points: [
          "Top notes introduce the fragrance.",
          "Heart notes reveal its central character.",
          "Base notes contribute depth and lasting presence.",
        ],
      },
      {
        heading: "The experience of scent",
        paragraphs: [
          "Fragrance is experienced differently by every individual. Skin, environment and personal perception all contribute to how a composition is experienced.",
        ],
      },
    ],
    closingTitle: "Experience the art of fragrance.",
    closingDescription:
      "Explore compositions that express the character of Arabian perfumery.",
    buttonLabel: "EXPLORE FRAGRANCES",
    buttonHref: "/collection",
  },

  ingredients: {
    label: "OUR CRAFT",
    title: "The Ingredients.",
    description:
      "Discover the elements that shape the character of fragrance.",
    introduction:
      "",
    keywords: ["Nature", "Character", "Composition"],
    sections: [
      {
        heading: "The essence of every composition.",
        paragraphs: [
          `Behind every memorable fragrance lies a world of extraordinary ingredients.
          
          From the delicate elegance of rose and jasmine to the warmth of amber, the richness of oud and the sophistication of woods and musk, each ingredient brings its own character to the art of perfumery.

          We celebrate the diversity of fragrance notes and the harmony they create when thoughtfully composed.

          Fresh citrus, captivating florals, aromatic spices, warm resins and deep woody accords — every element contributes to a unique olfactory journey.

          It is this beautiful interplay of ingredients that gives every fragrance its depth, personality and distinction.

          Every note has a purpose. Every composition tells a story.`,
        ],
      },
    ],
    closingTitle: "Explore the composition.",
    closingDescription:
      "Discover fragrances with distinctive aromatic characters.",
    buttonLabel: "DISCOVER OUR COLLECTIONS",
    buttonHref: "/collection",
  },

  "our-philosophy": {
    label: "ABOUT US",
    title: "Our Philosophy.",
    description:
      "Fragrance as an expression of identity and experience.",
    introduction:
      "",
    keywords: ["Authenticity", "Expression", "Experience"],
    sections: [
      {
        heading: "A fragrance is a reflection of who you are.",
        paragraphs: [
          `We believe fragrance is deeply personal. It is an extension of individuality, a reflection of character and an expression that stays long after words have faded.

          Our philosophy is rooted in the appreciation of fragrance as an experience rather than simply a product.

          Heritage — Inspired by the timeless traditions and rich fragrance culture of Arabia.

          Individuality — Celebrating the unique connection between a person and their signature scent.

          Elegance — Appreciating the beauty of thoughtful details, distinctive compositions and refined experiences.

          Passion — Driven by a lasting love for the art and world of perfumery.

          At Arabian Perfumes, we believe that true distinction is not always seen. Sometimes, it is remembered through a scent.

          Wear your identity. Leave your impression.`,
        ],
      },
    ],
    closingTitle: "A fragrance with meaning.",
    closingDescription:
      "Discover a fragrance that reflects your individuality.",
    buttonLabel: "EXPLORE OUR FRAGRANCES",
    buttonHref: "/collection",
  },
};

export type JournalArticle = {
  category: string;
  title: string;
  description: string;
  date: string;
};

export const journalArticles: JournalArticle[] = [
  {
    category: "THE ART OF PERFUMERY",
    title: "Understanding the Language of Fragrance",
    description:
      "Explore the different stages of a fragrance and how its character develops over time.",
    date: "FRAGRANCE JOURNAL",
  },
  {
    category: "ARABIAN HERITAGE",
    title: "The Cultural Significance of Fragrance",
    description:
      "Discover the enduring place of fragrance in Arabian traditions and hospitality.",
    date: "OUR HERITAGE",
  },
  {
    category: "FRAGRANCE GUIDE",
    title: "Discovering Your Signature Scent",
    description:
      "A thoughtful introduction to finding a fragrance that reflects your personality.",
    date: "FRAGRANCE GUIDE",
  },
];
