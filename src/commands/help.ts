import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command } from '../types';

export const helpCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Mostra todos os comandos disponíveis'),
  
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('📚 Comandos Disponíveis')
      .setDescription('Aqui estão todos os comandos que você pode usar:')
      .addFields(
        { name: '/ping', value: 'Verifica a latência do bot' },
        { name: '/bruno <mensagem>', value: 'Conversa comigo' },
        { name: '/tomates [dias]', value: 'Ranking dos que mais receberam 🍅 (padrão: 7 dias)' },
        { name: '/help', value: 'Mostra esta mensagem de ajuda' }
      )
      .setTimestamp()
      .setFooter({ text: 'Bruno Bot' });

    await interaction.reply({ embeds: [embed] });
  },
};
