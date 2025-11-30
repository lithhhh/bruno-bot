import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { Command } from '../types';

export const ajudaCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('ajuda')
    .setDescription('Mostra todos os comandos disponíveis'),
  
  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle('📚 Comandos Disponíveis')
      .setDescription('Aqui estão todos os comandos que você pode usar:')
      .addFields(
        { name: '/ping', value: 'Verifica a latência do bot' },
        { name: '/ajuda', value: 'Mostra esta mensagem de ajuda' }
      )
      .setTimestamp()
      .setFooter({ text: 'Bruno Bot' });

    await interaction.reply({ embeds: [embed] });
  },
};
