import { tarotDeck, type TarotCard } from "@/data/tarot-cards";

export type DrawnCard = {
  card: TarotCard;
  reversed: boolean;
};

export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rand() * (index + 1));
    const current = copy[index];
    copy[index] = copy[swapIndex];
    copy[swapIndex] = current;
  }
  return copy;
}

export function drawCards(count: number, rand: () => number = Math.random): DrawnCard[] {
  return shuffle(tarotDeck, rand)
    .slice(0, count)
    .map((card) => ({
      card,
      reversed: rand() < 0.35,
    }));
}

export function drawStickNumber(rand: () => number = Math.random): number {
  return 1 + Math.floor(rand() * 28);
}
