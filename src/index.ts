import { Client, GatewayIntentBits, Collection, Events } from 'discord.js';
import dotenv from 'dotenv';
import { Command } from './types';
import { registerCommands } from './deploy-commands';

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessages,
  ],
});

declare module 'discord.js' {
  export interface Client {
    commands: Collection<string, Command>;
  }
}

client.commands = new Collection();

import { pingCommand } from './commands/ping';
import { helpCommand } from './commands/help';
import { tomatoesCommand } from './commands/tomatoes';
import { brunoCommand } from './commands/bruno';
import { messagesCommand } from './commands/messages';

client.commands.set(pingCommand.data.name, pingCommand);
client.commands.set(helpCommand.data.name, helpCommand);
client.commands.set(tomatoesCommand.data.name, tomatoesCommand);
client.commands.set(brunoCommand.data.name, brunoCommand);
client.commands.set(messagesCommand.data.name, messagesCommand);

client.once(Events.ClientReady, async (c) => {
  console.log(`✅ Bruno is online! Logged in as ${c.user.tag}`);
  
  try {
    await registerCommands();
    console.log('✅ Commands registered successfully!');
  } catch (error) {
    console.error('❌ Error registering commands:', error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`Command ${interaction.commandName} not found.`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Error executing command ${interaction.commandName}:`, error);
    
    const errorMessage = 'Ocorreu um erro ao executar este comando!';
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: errorMessage, ephemeral: true });
    } else {
      await interaction.reply({ content: errorMessage, ephemeral: true });
    }
  }
});

const token = process.env.DISCORD_TOKEN;

if (!token) {
  console.error('❌ Discord token not found! Check your .env file');
  process.exit(1);
}

client.login(token);
