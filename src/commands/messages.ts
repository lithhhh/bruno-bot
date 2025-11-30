import { SlashCommandBuilder, TextChannel, ChannelType } from 'discord.js';
import { Command } from '../types';

export const messagesCommand: Command = {
  data: new SlashCommandBuilder()
    .setName('messages')
    .setDescription('Lista as últimas mensagens de um usuário')
    .setDefaultMemberPermissions(0x0000000000000008) // adm
    .addUserOption(option =>
      option
        .setName('usuario')
        .setDescription('Usuário para buscar mensagens')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option
        .setName('limite')
        .setDescription('Quantidade de mensagens (máx: 5000)')
        .setRequired(false)
        .setMinValue(1)
        .setMaxValue(5000)
    ),
  
  async execute(interaction) {
    if (!interaction.memberPermissions?.has('Administrator')) {
      await interaction.reply({ content: 'Você precisa ser ADM para usar este comando!', ephemeral: true });
      return;
    }
    
    await interaction.deferReply({ ephemeral: true });
    
    const targetUser = interaction.options.getUser('usuario', true);
    const limit = interaction.options.getInteger('limite') || 100;
    const guild = interaction.guild;
    
    if (!guild) {
      await interaction.editReply('Este comando só funciona em servidores!');
      return;
    }
    
    const userMessages: Array<{
      channel: string;
      content: string;
      timestamp: Date;
      url: string;
    }> = [];
    
    try {
      const channels = guild.channels.cache.filter(
        channel => channel.type === ChannelType.GuildText
      );
      
      for (const [, channel] of channels) {
        if (channel.type !== ChannelType.GuildText) continue;
        
        const textChannel = channel as TextChannel;
        
        try {
          let lastMessageId: string | undefined;
          let hasMore = true;
          
          while (hasMore && userMessages.length < limit) {
            const fetchOptions: { limit: number; before?: string } = { 
              limit: Math.min(100, limit - userMessages.length) 
            };
            
            if (lastMessageId) {
              fetchOptions.before = lastMessageId;
            }
            
            const messages = await textChannel.messages.fetch(fetchOptions);
            
            if (messages.size === 0) {
              hasMore = false;
              break;
            }
            
            for (const [, message] of messages) {
              if (message.author.id === targetUser.id) {
                userMessages.push({
                  channel: textChannel.name,
                  content: message.content || '[sem conteúdo]',
                  timestamp: message.createdAt,
                  url: message.url
                });
                
                if (userMessages.length >= limit) {
                  hasMore = false;
                  break;
                }
              }
            }
            
            lastMessageId = messages.last()?.id;
            
            if (messages.size < 100) {
              hasMore = false;
            }
          }
        } catch (error) {
          console.error(`Erro ao processar canal ${textChannel.name}:`, error);
        }
      }
      
      if (userMessages.length === 0) {
        console.log(JSON.stringify([]));
        await interaction.editReply(`Nenhuma mensagem encontrada de ${targetUser.username}`);
        return;
      }
      
      userMessages.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      
      const messageList = userMessages.map(msg => msg.content);
      
      console.log(JSON.stringify(messageList, null, 2));
      
      await interaction.editReply(
        `${userMessages.length} mensagens de ${targetUser.username} exportadas para o terminal`
      );
      
    } catch (error) {
      console.error('Erro ao buscar mensagens:', error);
      await interaction.editReply('Erro ao buscar mensagens!');
    }
  },
};
