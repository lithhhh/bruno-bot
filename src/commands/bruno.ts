import { SlashCommandBuilder } from 'discord.js';
import { Command } from '../types';
import { askBruno, addToHistory } from '../services/ai';

export const brunoCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('bruno')
    .setDescription('Fala comigo chefe')
    .addStringOption(option =>
      option
        .setName('mensagem')
        .setDescription('O que você quer perguntar?')
        .setRequired(true)
    ),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    const message = interaction.options.getString('mensagem', true);
    const username = interaction.user.username;
    
    try {
      addToHistory(username, message); // add pergunta no histórico
      const response = await askBruno(message, username);
      await interaction.editReply(response);
    } catch (error) {
      console.error('Erro no comando bruno:', error);
      await interaction.editReply('Ops, tive um problema aqui. Tenta de novo?');
    }
  },
};
