import { REST, Routes } from 'discord.js';
import dotenv from 'dotenv';
import { pingCommand } from './commands/ping';
import { helpCommand } from './commands/help';
import { tomatoesCommand } from './commands/tomatoes';
import { brunoCommand } from './commands/bruno';
import { messagesCommand } from './commands/messages';

dotenv.config();

const commands = [
  pingCommand.data.toJSON(),
  helpCommand.data.toJSON(),
  tomatoesCommand.data.toJSON(),
  brunoCommand.data.toJSON(),
  messagesCommand.data.toJSON(),
];

export async function registerCommands() {
  const token = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;
  const guildId = process.env.GUILD_ID;

  if (!token || !clientId) {
    throw new Error('Token or Client ID not found in .env');
  }

  const rest = new REST().setToken(token);

  try {
    console.log(`🔄 Registering ${commands.length} commands...`);

    if (guildId) {
      await rest.put(
        Routes.applicationGuildCommands(clientId, guildId),
        { body: commands }
      );
    } else {
      await rest.put(
        Routes.applicationCommands(clientId),
        { body: commands }
      );
    }

    console.log('✅ Commands registered!');
  } catch (error) {
    console.error('❌ Error registering commands:', error);
    throw error;
  }
}

if (require.main === module) {
  registerCommands()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
