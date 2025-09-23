import { Client, GatewayIntentBits, Partials } from "discord.js";
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel],
});

const inviteLink =
  "https://discord.com/oauth2/authorize?client_id=1419374410170896477&permissions=402729984&integration_type=0&scope=bot";

const TOKEN = process.env.TOKEN;
const NEWCOMER_ROLE = "newcomer";
const NEWCOMER_CHANNEL = "newcomers";

client.on("guildMemberAdd", async (member) => {
  const role = member.guild.roles.cache.find((r) => r.name === NEWCOMER_ROLE);
  if (role) await member.roles.add(role);

  const channel = member.guild.channels.cache.find(
    (c) => c.name === NEWCOMER_CHANNEL && c.isTextBased()
  );

  console.log(
    `Member '${member.user.tag}' added to ${member.guild.name} and given '${NEWCOMER_ROLE}' role`
  );

  if (channel) {
    await channel.send(
      `Hi ${member}, it's good to see you here! We're a community of Magic: The Gathering players in Ottawa and we're always growing.

In order to help with knowing who's who, please change your server nickname to your name or enter your name in this channel and we'll do it for you. Just a first name is fine, and we're looking forward to having you here!`
    );
  }
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  if (message.channel.name === NEWCOMER_CHANNEL) {
    const member = message.member;

    try {
      console.log(
        `${member.user.tag} messaged nickname to be '${message.content}'`
      );
      await member.setNickname(message.content);
    } catch (err) {
      console.error("Failed to set nickname:", err);
    }

    promote(member);
  }
});

client.on("guildMemberUpdate", async (oldMember, newMember) => {
  if (oldMember.nickname !== newMember.nickname && newMember.nickname) {
    console.log(
      `${newMember.user.tag} changed nickname to '${newMember.nickname}'`
    );
    await promote(newMember);
  }
});

async function promote(member) {
  const newcomer = member.guild.roles.cache.find(
    (r) => r.name === NEWCOMER_ROLE
  );

  if (!newcomer) return;

  if (member.roles.cache.has(newcomer.id)) {
    try {
      await member.roles.remove(newcomer);
      console.log(`Removed newcomer role from ${member.user.tag}`);
    } catch (err) {
      console.error(`Failed to promote ${member.user.tag}:`, err);
    }
  }
}

client.on('clientReady', async () => {
  console.log('Bot connected!');
  console.log('Listening for updates...')
});

client.login(TOKEN);
