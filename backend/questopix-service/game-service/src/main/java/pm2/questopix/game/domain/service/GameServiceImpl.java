package pm2.questopix.game.domain.service;

import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import pm2.questopix.game.data.entity.GameDataEntity;
import pm2.questopix.game.data.entity.StageDataEntity;
import pm2.questopix.game.data.repository.GameRepository;
import pm2.questopix.game.domain.dto.AllGamesDomainResponse;
import pm2.questopix.game.domain.dto.GameDataRequest;
import pm2.questopix.game.domain.dto.GameDataResponse;
import pm2.questopix.game.domain.dto.GameDomainRequest;
import pm2.questopix.game.domain.dto.GameDomainResponse;
import pm2.questopix.game.domain.dto.GameIdDomainRequest;
import pm2.questopix.game.domain.dto.entity.ActionDomainEntity;
import pm2.questopix.game.domain.dto.entity.AllGamesDataResponse;
import pm2.questopix.game.domain.dto.entity.GameDomainEntity;
import pm2.questopix.game.domain.dto.entity.StageDomainEntity;
import pm2.questopix.game.domain.mapper.GameDomainMapper;
import pm2.questopix.shared.ImageLoader;
import pm2.questopix.shared.JWTDecoder;
import pm2.questopix.shared.UserInfo;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;


@Service
@Slf4j
@RequiredArgsConstructor
public class GameServiceImpl implements GameService {
    private final GameRepository gameRepository;
    private final GameDomainMapper gameDomainMapper;
    private final JWTDecoder jwtDecoder;
    private final ImageLoader imageLoader;
    private static final String UPLOAD_DIR = "backend/questopix-service/game-service/src/main/resources/uploads/img/";
    private static final String FILE_EXTENSION = ".png";
    private static final String DEFAULT_IMAGE_PATH = UPLOAD_DIR + "default_image" + FILE_EXTENSION;

    @Override
    public GameDomainResponse createGame(GameDomainRequest gameDomainRequest) {
        log.info("Create game process started");
        UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(gameDomainRequest.getAuthorization());
        GameDomainEntity gameToSave = gameDomainRequest.getGame();
        checkStageOrders(gameToSave.getStages());
//        checkActionOrders(gameToSave.getStages()); // FE is using the action order for other purpose and therefore actions do not have unique order

        String gameEncodedImage = gameToSave.getCoverImage();
        List<String> stageEncodedImages = getStageEncodedImages(gameToSave);

        gameToSave.setCoverImage(null);
        gameToSave.getStages().forEach(stage -> stage.setImage(null));
        gameToSave.setCreatorUsername(userInfo.getUsername());

        GameDataRequest createGameDataRequest = gameDomainMapper.toGameDataRequest(gameDomainRequest);
        GameDataResponse gameDataResponse = gameRepository.createGame(createGameDataRequest);
        GameDataEntity savedGame = gameDataResponse.getGame();

        updateImages(savedGame, gameEncodedImage, stageEncodedImages);
        GameDataRequest updateImagesRequest = GameDataRequest.builder()
                .game(savedGame)
                .build();
        GameDataResponse updatedGameDataResponse = gameRepository.updateGame(updateImagesRequest);
        setGameEncodedImage(updatedGameDataResponse.getGame());
        log.info("Game created");
        return gameDomainMapper.toGameDomainResponse(updatedGameDataResponse);
    }

    @Override
    public GameDomainResponse getGame(GameIdDomainRequest request) {
        log.info("Get game process started");
        GameDataResponse gameDataResponse = gameRepository.getGame(request.getGameId());
        GameDataEntity fetchedGame = gameDataResponse.getGame();

        if (fetchedGame == null) {
            throw new EntityNotFoundException("Game with id " + request.getGameId() + " was not found.");
        }

        if (fetchedGame.getIsPublic()) {
            return gameDomainMapper.toGameDomainResponse(gameDataResponse);
        }

        if (request.getAuthorization() == null) {
            throw new AccessDeniedException("You do not have permission to access this game.");
        }

        UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(request.getAuthorization());
        if (!fetchedGame.getIsPublic() && !userInfo.getUsername().equals(fetchedGame.getCreatorUsername())) {
            throw new AccessDeniedException("You do not have permission to access this game.");
        }

        setGameEncodedImage(fetchedGame);
        log.info("Returning game");
        return gameDomainMapper.toGameDomainResponse(gameDataResponse);
    }

    @Override
    public AllGamesDomainResponse getAllGames(String authorization) {
        log.info("Get all games process started");
        AllGamesDataResponse allGamesDataResponse;
        if (authorization == null) {
            allGamesDataResponse = gameRepository.getAllPublicGames();
        } else {
            UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(authorization);
            allGamesDataResponse = gameRepository.getAllGamesByCreatorUsername(userInfo.getUsername());
        }

        allGamesDataResponse.getGames()
                .forEach(this::setGameEncodedImage);
        log.info("Returning all games");
        return gameDomainMapper.toAllGamesDomainResponse(allGamesDataResponse);
    }

    @Override
    public GameDomainResponse updateGame(GameDomainRequest request, String gameId) {
        log.info("Update game process started");
        UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(request.getAuthorization());
        GameDataResponse existingGameResponse = gameRepository.getGame(UUID.fromString(gameId));

        if (existingGameResponse == null) {
            throw new EntityNotFoundException("Game with id " + gameId + " was not found.");
        }

        GameDomainEntity gameToUpdate = request.getGame();
        if (!Objects.equals(gameId, gameToUpdate.getGameId().toString())
                || !Objects.equals(existingGameResponse.getGame().getCreatorUsername(), userInfo.getUsername())) {
            throw new AccessDeniedException("You do not have permission to update this game.");
        }
        checkStageOrders(gameToUpdate.getStages());
        //        checkActionOrders(gameToSave.getStages()); // FE is using the action order for other purpose and therefore actions do not have unique order

        String gameEncodedImage = gameToUpdate.getCoverImage();
        List<String> stageEncodedImages = getStageEncodedImages(gameToUpdate);

        gameToUpdate.setCreatorUsername(userInfo.getUsername());

        GameDataRequest gameDataRequest = gameDomainMapper.toGameDataRequest(request);
        updateImages(gameDataRequest.getGame(), gameEncodedImage, stageEncodedImages);
        gameRepository.updateGame(gameDataRequest);

        GameDomainResponse gameDomainResponse = new GameDomainResponse();
        gameDomainResponse.setGame(gameToUpdate);
        log.info("Game updated");
        return gameDomainResponse;
    }

    @Override
    public GameDomainResponse changeGameState(GameIdDomainRequest request, Boolean isPublished, Boolean isPublic) {
        log.info("Changing state of game process started");
        GameDataResponse existingGameResponse = gameRepository.getGame(request.getGameId());
        UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(request.getAuthorization());
        GameDataEntity fetchedGame = existingGameResponse.getGame();

        if (fetchedGame == null) {
            throw new EntityNotFoundException("Game with id " + request.getGameId() + " was not found.");
        }
        if (!Objects.equals(fetchedGame.getCreatorUsername(), userInfo.getUsername())) {
            throw new AccessDeniedException("You do not have permission to change state of this game.");
        }

        gameRepository.changeGameState(request.getGameId(), isPublic, isPublished);
        fetchedGame.setIsPublic(isPublic);
        fetchedGame.setIsPublished(isPublished);
        setGameEncodedImage(fetchedGame);
        log.info("Changing status finished");
        return gameDomainMapper.toGameDomainResponse(existingGameResponse);
    }

    private void checkStageOrders(List<StageDomainEntity> stages) {
        long distinctCount = stages.stream()
                .map(StageDomainEntity::getOrder)
                .distinct()
                .count();
        if (distinctCount != stages.size()) {
            throw new IllegalArgumentException("Stage orders must be unique.");
        }
    }

    private void checkActionOrders(List<StageDomainEntity> stages) {
        boolean hasDuplicates = stages.stream()
                .anyMatch(stage -> {
                    long distinctCount = stage.getActions().stream()
                            .map(ActionDomainEntity::getOrder)
                            .distinct()
                            .count();
                    return distinctCount != stage.getActions().size();
                });
        if (hasDuplicates) {
            throw new IllegalArgumentException("Action orders within a stage must be unique.");
        }
    }

    @Override
    public void deleteGame(GameIdDomainRequest request) {
        log.info("Deleting game with id: {}", request.getGameId());

        GameDataResponse gameDataResponse = gameRepository.getGame(request.getGameId());
        GameDataEntity fetchedGame = gameDataResponse.getGame();
        UserInfo userInfo = jwtDecoder.extractUserInfoFromJWT(request.getAuthorization());

        if (fetchedGame == null) {
            throw new EntityNotFoundException("Game with id " + request.getGameId() + " was not found.");
        }
        if (!Objects.equals(fetchedGame.getCreatorUsername(), userInfo.getUsername())) {
            throw new AccessDeniedException("You do not have permission to change state of this game.");
        }

        if (!Objects.equals(fetchedGame.getCoverImage(), DEFAULT_IMAGE_PATH)) {
            imageLoader.deleteImage(fetchedGame.getCoverImage());
        }
        for (StageDataEntity stage : fetchedGame.getStages()) {
            if (!stage.getImage().equals(DEFAULT_IMAGE_PATH)) {
                imageLoader.deleteImage(stage.getImage());
            }
        }
        gameRepository.deleteGame(request.getGameId());

        log.info("Game with id: {} was deleted.", request.getGameId());
    }

    private void updateImages(GameDataEntity game, String gameEncodedImage, List<String> stageEncodedImages) {
        setGameImagePath(game, gameEncodedImage);
        setStageImagesPaths(game, stageEncodedImages);
    }

    private void setStageImagesPaths(GameDataEntity game, List<String> stageEncodedImages) {
        for (int i = 0; i < game.getStages().size(); i++) {
            if (stageEncodedImages.get(i) == null) {
                game.getStages().get(i).setImage(DEFAULT_IMAGE_PATH);
                continue;
            }
            String filename = UPLOAD_DIR + game.getGameId() + "-stage-" + game.getStages().get(i).getStageId() + FILE_EXTENSION;
            imageLoader.saveImage(stageEncodedImages.get(i), filename);
            game.getStages().get(i).setImage(filename);
        }
    }

    private void setGameImagePath(GameDataEntity game, String gameEncodedImage) {
        String filename;
        if (gameEncodedImage == null) {
            filename = DEFAULT_IMAGE_PATH;
        } else {
            filename = UPLOAD_DIR + game.getGameId().toString() + FILE_EXTENSION;
            imageLoader.saveImage(gameEncodedImage, filename);
        }

        game.setCoverImage(filename);
    }

    private List<String> getStageEncodedImages(GameDomainEntity game) {
        List<String> stageEncodedImages = new ArrayList<>();
        for(int i = 0; i < game.getStages().size(); i++) {
            stageEncodedImages.add(game.getStages().get(i).getImage());
        }
        return stageEncodedImages;
    }

    private void setGameEncodedImage(GameDataEntity gameDataEntity) {
        String encodedImage = imageLoader.encodeImage(gameDataEntity.getCoverImage());
        gameDataEntity.setCoverImage(encodedImage);
        gameDataEntity.getStages().forEach(
                stage -> stage.setImage(
                        imageLoader.encodeImage(stage.getImage())
                )
        );
    }
}
