export const formatBookCount = (count: number): string => {
  const remainder10 = count % 10;
  const remainder100 = count % 100;
  const word =
    remainder10 === 1 && remainder100 !== 11
      ? "книга"
      : remainder10 >= 2 && remainder10 <= 4 && (remainder100 < 12 || remainder100 > 14)
        ? "книги"
        : "книг";

  return `${count} ${word}`;
};
