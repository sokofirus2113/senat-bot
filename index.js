const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder,
  Events
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const TOKEN = process.env.TOKEN;
const APPLY_CHANNEL = "ID_KANAŁU_PODANIA";
const ROLE_ID = "1472240625985257554";

client.once("ready", () => {
  console.log("Bot działa");
});

client.on("interactionCreate", async interaction => {

  if (interaction.isChatInputCommand() && interaction.commandName === "panel") {
    const embed = new EmbedBuilder()
      .setTitle("🏛 Senat RolePlay")
      .setDescription("Kliknij Aplikuj")
      .setColor("Blue");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("apply")
        .setLabel("Aplikuj")
        .setStyle(ButtonStyle.Primary)
    );

    return interaction.reply({ embeds: [embed], components: [row] });
  }

  if (interaction.isButton() && interaction.customId === "apply") {
    const modal = new ModalBuilder()
      .setCustomId("form")
      .setTitle("Podanie");

    modal.addComponents(
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("discord")
          .setLabel("Nick Discord")
          .setStyle(TextInputStyle.Short)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("roblox")
          .setLabel("Nick Roblox")
          .setStyle(TextInputStyle.Short)
      ),
      new ActionRowBuilder().addComponents(
        new TextInputBuilder()
          .setCustomId("ic")
          .setLabel("Imię i nazwisko IC")
          .setStyle(TextInputStyle.Short)
      )
    );

    return interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId === "form") {
    const discord = interaction.fields.getTextInputValue("discord");
    const roblox = interaction.fields.getTextInputValue("roblox");
    const ic = interaction.fields.getTextInputValue("ic");

    const channel = await client.channels.fetch(APPLY_CHANNEL);

    const embed = new EmbedBuilder()
      .setTitle("📥 Nowe podanie")
      .addFields(
        { name: "Discord", value: discord },
        { name: "Roblox", value: roblox },
        { name: "IC", value: ic },
        { name: "Użytkownik", value: `<@${interaction.user.id}>` }
      )
      .setColor("Green");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`accept_${interaction.user.id}`)
        .setLabel("Zatwierdź")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`reject_${interaction.user.id}`)
        .setLabel("Odrzuć")
        .setStyle(ButtonStyle.Danger)
    );

    await channel.send({ embeds: [embed], components: [row] });

    return interaction.reply({ content: "Wysłano!", ephemeral: true });
  }

  if (interaction.isButton()) {
    const [type, id] = interaction.customId.split("_");

    const member = await interaction.guild.members.fetch(id).catch(() => null);

    if (type === "accept") {
      if (member) await member.roles.add(ROLE_ID);

      return interaction.update({
        content: "✅ Zaakceptowano",
        components: []
      });
    }

    if (type === "reject") {
      return interaction.update({
        content: "❌ Odrzucono",
        components: []
      });
    }
  }
});

client.login(TOKEN);
