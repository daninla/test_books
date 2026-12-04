import sequelize from "../config/dbConfig.js";
import { umzug } from "./umzug.js";

const run = async (): Promise<void> => {
  const action = process.argv[2] ?? "up";

  try {
    await sequelize.authenticate();

    if (action === "up") {
      await umzug.up();
      return;
    }

    if (action === "down") {
      await umzug.down();
      return;
    }

    if (action === "down:all") {
      await umzug.down({ to: 0 });
      return;
    }

    if (action === "status") {
      const executed = await umzug.executed();
      const pending = await umzug.pending();

      console.info("Застосовані міграції:", executed.map(({ name }) => name));
      console.info("Очікують застосування:", pending.map(({ name }) => name));
      return;
    }

    throw new Error(`Невідома команда міграції: ${action}`);
  } finally {
    await sequelize.close();
  }
};

void run().catch((error: unknown) => {
  console.error("Не вдалося виконати команду міграції:", error);
  process.exitCode = 1;
});
