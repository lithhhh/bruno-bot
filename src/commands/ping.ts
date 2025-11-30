import { SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';

export const pingCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Verifica a latência do bot'),
 
  async execute(interaction) {
    const sent = await interaction.reply({ content: '🏓 Pong!', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(interaction.client.ws.ping);
    
    await interaction.editReply(
      `Pong!\n` +
      `Latência: ${latency}ms\n` +
      `API: ${apiLatency}ms`
    );
  },
};
