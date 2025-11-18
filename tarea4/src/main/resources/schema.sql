CREATE TABLE IF NOT EXISTS `nota` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `aviso_id` INT NOT NULL,
  `nota` INT NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_nota_aviso` (`aviso_id` ASC),
  CONSTRAINT `fk_nota_aviso`
    FOREIGN KEY (`aviso_id`)
    REFERENCES `aviso_adopcion` (`id`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE = InnoDB;
