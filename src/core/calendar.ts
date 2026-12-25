/** Three days a year the title screen moves next to the tree. */
export const festive = (d = new Date()): boolean => d.getMonth() === 11 && d.getDate() >= 24 && d.getDate() <= 26;
