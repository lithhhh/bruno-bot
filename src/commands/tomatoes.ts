import { SlashCommandBuilder, EmbedBuilder, ChannelType, Collection, Message, TextChannel } from 'discord.js';
import { Command } from '../types';

export const tomatoesCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('tomates')
    .setDescription('Veja o ranking dos que mais receberam tomates 🍅 nos últimos 7 dias')
    .addIntegerOption(option =>
      option
        .setName('dias')
        .setDescription('quantos dias para trás analisar (default: 7)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(30)
    ),
  
  async execute(interaction) {
    await interaction.deferReply();
    
    const days = interaction.options.getInteger('dias') || 7;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const guild = interaction.guild;
    if (!guild) {
      await interaction.editReply('Este comando só funciona em servidores!');
      return;
    }
    
    const tomatoCounts = new Map<string, { username: string; count: number }>();
    
    try {
      const channels = guild.channels.cache.filter(
        channel => channel.type === ChannelType.GuildText
      );
      
      let totalMessages = 0;
      let processedChannels = 0;
      
      for (const [, channel] of channels) {
        if (channel.type !== ChannelType.GuildText) continue;
        
        const textChannel = channel as TextChannel;
        
        try {
          let lastMessageId: string | undefined;
          let hasMore = true;
          
          while (hasMore) {
            const fetchOptions: { limit: number; before?: string } = { limit: 100 };
            if (lastMessageId) {
              fetchOptions.before = lastMessageId;
            }
            
            const messages = await textChannel.messages.fetch(fetchOptions);
            
            if (messages.size === 0) {
              hasMore = false;
              break;
            }
            
            for (const [, message] of messages) {
              if (message.createdAt < cutoffDate) {
                hasMore = false;
                break;
              }
              
              if (!message.author || message.author.bot) continue;
              
              const tomatoReaction = message.reactions.cache.find(
                (reaction) => reaction.emoji.name === '🍅'
              );
              
              if (tomatoReaction && tomatoReaction.count > 0) {
                const authorId = message.author.id;
                const current = tomatoCounts.get(authorId) || {
                  username: message.author.username,
                  count: 0
                };
                
                current.count += tomatoReaction.count;
                tomatoCounts.set(authorId, current);
              }
              
              totalMessages++;
            }
            
            lastMessageId = messages.last()?.id;
            
            if (messages.size < 100) {
              hasMore = false;
            }
          }

          processedChannels++;
        } catch (error) {
          console.error(`Erro ao processar canal ${textChannel.name}:`, error);
        }
      }
      
      if (tomatoCounts.size === 0) {
        await interaction.editReply(`🍅 Ninguém recebeu tomates nos últimos ${days} dias!\n\n📊 Analisadas **${totalMessages}** mensagens em **${processedChannels}** canais.`);
        return;
      }
      
      const topTomatoes = Array.from(tomatoCounts.entries())
        .map(([userId, data]) => ({ userId, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);
      
      const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
      
      const description = topTomatoes
        .map((entry, index) => {
          return `${medals[index]} **${entry.username}** - ${entry.count} tomate${entry.count !== 1 ? 's' : ''}`;
        })
        .join('\n');
      
      const embed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle(`🍅 Top 5 - Hall da Vergonha dos Tomates`)
        .setDescription(description)
        .addFields({
          name: '📊 Estatísticas',
          value: `Período: **${days} dias**\nMensagens analisadas: **${totalMessages}**`
        })
        .setFooter({ text: 'Reaja com 🍅 nas mensagens!' })
        .setTimestamp();
      
      await interaction.editReply({ embeds: [embed] });
      
    } catch (error) {
      console.error('Erro ao processar tomates:', error);
      await interaction.editReply('Ocorreu um erro ao processar os tomates!');
    }
  },
};
